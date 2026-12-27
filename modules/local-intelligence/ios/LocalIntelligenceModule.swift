import AVFoundation
import ExpoModulesCore
import Foundation
import FoundationModels
import Speech
import UIKit
import UserNotifications

@available(iOS 26.0, *)
@Generable
struct ExpenseDraft {
  @Guide(
    description:
      "Numeric expense amount, without currency; for 20 rupees return 20. Empty only if no amount is stated"
  )
  var amount: String
  @Guide(description: "Date as YYYY-MM-DD if determinable, otherwise empty")
  var date: String
  @Guide(
    description: "Brief description in 2 to 4 words based only on the input; do not invent details")
  var description: String
  @Guide(
    description:
      "Zero or more IDs copied exactly from the provided list of existing tags. Never invent IDs.")
  var tagIds: [String]
}

@available(iOS 26.0, *)
@Generable
struct ExpenseDrafts {
  @Guide(description: "Expense drafts found in the input; empty if there is no expense")
  var expenses: [ExpenseDraft]
}

public class LocalIntelligenceModule: Module {
  private let audioEngine = AVAudioEngine()
  private var speechRequest: SFSpeechAudioBufferRecognitionRequest?
  private var speechTask: SFSpeechRecognitionTask?
  private var recording = false
  private var speechGeneration = 0
  private var speechTranscript = SpeechTranscript()

  public func definition() -> ModuleDefinition {
    Name("LocalIntelligence")
    Events("onTranscript", "onSpeechError", "onSpeechEnd", "onAudioInput", "onAudioSignal")

    AsyncFunction("stageMockBackup") { (json: String) throws -> String in
      try BackupMockFiles.stage(json)
    }

    AsyncFunction("uploadMockBackup") { (path: String) throws in
      try BackupMockFiles.upload(path)
    }

    AsyncFunction("removeMockBackupStage") { (path: String) throws in
      try BackupMockFiles.removeStage(path)
    }

    AsyncFunction("readMockBackup") { () throws -> String? in
      try BackupMockFiles.read()
    }

    AsyncFunction("requestBackupNotifications") { () async throws -> Bool in
      try await UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound])
    }

    AsyncFunction("notifyBackupComplete") { () async throws in
      let content = UNMutableNotificationContent()
      content.title = "Savingsail mock backup complete"
      content.body = "The mock backup was saved on this device, not in iCloud."
      content.sound = .default
      let request = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: nil)
      try await UNUserNotificationCenter.current().add(request)
    }

    AsyncFunction("availableSymbols") { (names: [String]) -> [String] in
      names.filter { UIImage(systemName: $0) != nil }
    }

    AsyncFunction("availability") { () -> String in
      guard #available(iOS 26.0, *) else { return "Requires iOS 26 or later" }
      switch SystemLanguageModel.default.availability {
      case .available: return "available"
      case .unavailable(let reason): return "On-device AI unavailable: \(reason)"
      }
    }

    AsyncFunction("extract") {
      (input: String, tags: [[String: String]]) async throws -> [[String: Any]] in
      guard #available(iOS 26.0, *) else {
        throw PrototypeError.message("Requires iOS 26 or later")
      }
      guard case .available = SystemLanguageModel.default.availability else {
        throw PrototypeError.message("On-device AI is unavailable. Switch to manual entry.")
      }
      let formatter = DateFormatter()
      formatter.dateFormat = "yyyy-MM-dd"
      let today = formatter.string(from: Date())
      let tagData = try JSONSerialization.data(withJSONObject: tags, options: [.sortedKeys])
      let tagList = String(decoding: tagData, as: UTF8.self)
      let allowed = Set(tags.compactMap { $0["id"] })
      let session = LanguageModelSession(
        model: SystemLanguageModel.default,
        instructions: """
          Extract every expense as a separate draft. Extract stated amounts in digits without currency.
          In a rupee expense, "two fifty rupees" means 250. "Fifty rupees" means 50.
          Preserve explicit decimals and paise: "two rupees and fifty paise" means 2.50.
          Never restore a digit you assume the speaker omitted. Do not invent amounts or calculate totals.
          Today is \(today). Resolve relative dates from today; if none is mentioned use today.
          Write a concise 2 to 4 word description based only on stated details; do not invent details to reach the length.
          Choose zero or more relevant tag IDs only from the supplied list. Use an empty list if no tag fits. Do not invent tags.
          """)
      let response = try await session.respond(
        to: "Available tags (JSON): \(tagList)\nExpense description: \(input)",
        generating: ExpenseDrafts.self)
      return response.content.expenses.map { draft -> [String: Any] in
        var seen = Set<String>()
        let validIds = draft.tagIds.filter { allowed.contains($0) && seen.insert($0).inserted }
        return [
          "amount": draft.amount, "date": draft.date, "description": draft.description,
          "tagIds": validIds,
        ]
      }
    }

    AsyncFunction("startSpeech") { (promise: Promise) in
      SFSpeechRecognizer.requestAuthorization { status in
        guard status == .authorized else {
          promise.reject("SPEECH_PERMISSION", "Speech recognition permission was not granted")
          return
        }
        AVAudioSession.sharedInstance().requestRecordPermission { allowed in
          guard allowed else {
            promise.reject("MIC_PERMISSION", "Microphone permission was not granted")
            return
          }
          DispatchQueue.main.async {
            do {
              try self.beginRecording()
              promise.resolve(nil)
            } catch { promise.reject("SPEECH_START", error.localizedDescription) }
          }
        }
      }
    }.runOnQueue(.main)

    AsyncFunction("stopSpeech") { () in self.finishRecording() }.runOnQueue(.main)
    OnDestroy {
      DispatchQueue.main.async {
        self.speechGeneration += 1
        self.stopMicrophone()
        self.speechTask?.cancel()
        self.speechTask = nil
      }
    }
  }

  private func beginRecording() throws {
    guard speechTask == nil else {
      throw PrototypeError.message("Speech recognition is still in progress")
    }
    speechGeneration += 1
    speechTranscript = SpeechTranscript()
    let generation = speechGeneration
    guard let recognizer = SFSpeechRecognizer(locale: Locale(identifier: "en-IN")),
      recognizer.isAvailable, recognizer.supportsOnDeviceRecognition
    else {
      throw PrototypeError.message(
        "On-device English (India) speech recognition is unavailable on this device.")
    }
    let audioSession = AVAudioSession.sharedInstance()
    try audioSession.setCategory(.record, mode: .measurement, options: .duckOthers)
    try audioSession.setActive(true, options: .notifyOthersOnDeactivation)
    let request = SFSpeechAudioBufferRecognitionRequest()
    request.requiresOnDeviceRecognition = true
    request.shouldReportPartialResults = true
    request.taskHint = .dictation
    request.contextualStrings = ["I paid", "I spent", "rupees", "paise"]
    speechRequest = request
    speechTask = recognizer.recognitionTask(with: request) { [weak self] result, error in
      DispatchQueue.main.async {
        guard let self = self, self.speechGeneration == generation, self.speechTask != nil else {
          return
        }
        if let result = result, !result.bestTranscription.formattedString.isEmpty {
          let transcription = result.bestTranscription
          let previous = self.speechTranscript
          self.speechTranscript.replace(with: transcription)
          let combined = self.speechTranscript.text
          if result.isFinal {
            let alternatives = result.transcriptions.dropFirst().prefix(2).compactMap {
              candidate -> String? in
              guard !candidate.formattedString.isEmpty else { return nil }
              if combined != transcription.formattedString,
                !candidate.segments.contains(where: { $0.duration > 0 })
              {
                return nil
              }
              var alternative = previous
              alternative.replace(with: candidate)
              return alternative.text
            }
            self.stopMicrophone()
            self.speechTask = nil
            self.sendEvent(
              "onSpeechEnd",
              [
                "text": combined, "rawFinalText": transcription.formattedString,
                "alternatives": alternatives,
              ])
            return
          }
          self.sendEvent("onTranscript", ["text": combined])
        }
        if let error = error {
          let details = error as NSError
          self.endSpeechWithError(
            "\(error.localizedDescription) (\(details.domain) \(details.code))")
        } else if result?.isFinal == true {
          self.endSpeechWithError(
            "No final transcript was available. Check the text or record again.")
        }
      }
    }
    let input = audioEngine.inputNode
    let inputCheck = AudioInputCheck()
    input.installTap(onBus: 0, bufferSize: 1024, format: input.outputFormat(forBus: 0)) {
      [weak self] buffer, _ in
      request.append(buffer)
      if inputCheck.shouldReport(buffer) {
        self?.sendEvent("onAudioInput", ["received": true])
      }
      if inputCheck.hasSignal(buffer) {
        self?.sendEvent("onAudioSignal", ["detected": true])
      }
    }
    audioEngine.prepare()
    do { try audioEngine.start() } catch {
      input.removeTap(onBus: 0)
      speechTask?.cancel()
      speechTask = nil
      speechRequest = nil
      try? audioSession.setActive(false, options: .notifyOthersOnDeactivation)
      throw error
    }
    recording = true
  }

  private func finishRecording() {
    guard recording else { return }
    stopMicrophone()
    // endAudio allows Apple to revise the last partial result before extraction.
    let generation = speechGeneration
    DispatchQueue.main.asyncAfter(deadline: .now() + 10) { [weak self] in
      guard let self, self.speechGeneration == generation, self.speechTask != nil else { return }
      self.endSpeechWithError(
        "Speech recognition timed out. Check the partial text or record again.")
    }
  }

  private func endSpeechWithError(_ message: String) {
    stopMicrophone()
    speechTask?.cancel()
    speechTask = nil
    sendEvent("onSpeechError", ["message": message])
  }

  private func stopMicrophone() {
    guard recording else { return }
    recording = false
    audioEngine.stop()
    audioEngine.inputNode.removeTap(onBus: 0)
    speechRequest?.endAudio()
    speechRequest = nil
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
  }
}

// Each callback can revise earlier words or cover a later part of the same recording.
// Keep only words whose timed audio precedes the incoming result.
private struct SpeechTranscript {
  struct Segment {
    let start: TimeInterval
    let duration: TimeInterval
    let textEnd: Int  // UTF-16 offset in Apple's formatted text
  }

  private(set) var text = ""
  private var segments: [Segment] = []

  mutating func replace(with raw: String, segments incoming: [Segment]) {
    let rawLength = raw.utf16.count
    guard let first = incoming.first,
      incoming.allSatisfy({
        $0.start.isFinite && $0.start >= 0 && $0.duration.isFinite && $0.duration >= 0
          && $0.textEnd > 0 && $0.textEnd <= rawLength
      })
    else {
      // An untimed hypothesis provides no evidence that an earlier partial was separate speech.
      text = raw
      segments = []
      return
    }

    // A zero duration in a partial is unknown, not proof the word finished at its start.
    let prefix = segments.prefix {
      $0.duration > 0 && $0.start + $0.duration <= first.start + 0.000_001
    }
    var precedingText = ""
    if let last = prefix.last {
      precedingText =
        prefix.count == segments.count ? text : (text as NSString).substring(to: last.textEnd)
      precedingText += " "
    }
    let offset = precedingText.utf16.count
    text = precedingText + raw
    segments =
      Array(prefix)
      + incoming.map {
        Segment(start: $0.start, duration: $0.duration, textEnd: offset + $0.textEnd)
      }
  }
}

extension SpeechTranscript {
  fileprivate mutating func replace(with transcription: SFTranscription) {
    replace(
      with: transcription.formattedString,
      segments: transcription.segments.map {
        Segment(start: $0.timestamp, duration: $0.duration, textEnd: NSMaxRange($0.substringRange))
      })
  }
}

private final class AudioInputCheck {
  private var reported = false
  private var reportedSignal = false
  func shouldReport(_ buffer: AVAudioPCMBuffer) -> Bool {
    guard !reported, buffer.frameLength > 0 else { return false }
    reported = true
    return true
  }
  func hasSignal(_ buffer: AVAudioPCMBuffer) -> Bool {
    guard !reportedSignal, let samples = buffer.floatChannelData?[0] else { return false }
    for index in 0..<Int(buffer.frameLength) where abs(samples[index]) > 0.001 {
      reportedSignal = true
      return true
    }
    return false
  }
}

private enum PrototypeError: LocalizedError {
  case message(String)
  var errorDescription: String? {
    if case .message(let message) = self { return message }
    return nil
  }
}
