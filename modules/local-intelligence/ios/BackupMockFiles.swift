import Foundation

enum BackupMockFiles {
  private static let prefix = "savingsail-backup-stage-"

  private static func savedURL() throws -> URL {
    let directory = try FileManager.default.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
    return directory.appendingPathComponent("savingsail-mock-backup.json")
  }

  static func stage(_ json: String) throws -> String {
    let url = FileManager.default.temporaryDirectory.appendingPathComponent("\(prefix)\(UUID().uuidString).json")
    try Data(json.utf8).write(to: url, options: .atomic)
    return url.path
  }

  private static func checkedStage(_ path: String) throws -> URL {
    let url = URL(fileURLWithPath: path).standardizedFileURL
    guard url.deletingLastPathComponent() == FileManager.default.temporaryDirectory.standardizedFileURL,
          url.lastPathComponent.hasPrefix(prefix), url.pathExtension == "json" else {
      throw NSError(domain: "SavingsailBackup", code: 1, userInfo: [NSLocalizedDescriptionKey: "Invalid staged backup file."])
    }
    return url
  }

  static func upload(_ path: String) throws {
    let data = try Data(contentsOf: checkedStage(path))
    try data.write(to: savedURL(), options: .atomic)
  }

  static func removeStage(_ path: String) throws {
    let url = try checkedStage(path)
    if FileManager.default.fileExists(atPath: url.path) { try FileManager.default.removeItem(at: url) }
  }

  static func read() throws -> String? {
    let url = try savedURL()
    guard FileManager.default.fileExists(atPath: url.path) else { return nil }
    return try String(contentsOf: url, encoding: .utf8)
  }
}
