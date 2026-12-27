import Foundation

/// App-managed iCloud documents. A staged write is not proof of an iCloud upload.
enum BackupCloudStorage {
  enum StorageError: LocalizedError {
    case unavailable
    case invalidIdentifier
    case encoding

    var errorDescription: String? {
      switch self {
      case .unavailable: return "iCloud backup storage is unavailable."
      case .invalidIdentifier: return "Invalid backup identifier."
      case .encoding: return "Unable to prepare the backup."
      }
    }
  }

  private static func container() throws -> URL {
    guard let url = FileManager.default.url(forUbiquityContainerIdentifier: nil) else {
      throw StorageError.unavailable
    }
    return url.appendingPathComponent("SavingsailBackups", isDirectory: true)
  }

  private static func backupURL(_ identifier: String) throws -> URL {
    guard let uuid = UUID(uuidString: identifier) else { throw StorageError.invalidIdentifier }
    return try container().appendingPathComponent("savingsail-\(uuid.uuidString).json")
  }

  /// Write a prepared snapshot into the iCloud container. The caller must separately
  /// inspect upload state and must not interpret this return as cloud synchronization.
  static func stage(_ json: String, identifier: String) throws {
    guard let data = json.data(using: .utf8) else { throw StorageError.encoding }
    let directory = try container()
    try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
    let destination = try backupURL(identifier)
    var coordinationError: NSError?
    var writeError: Error?
    NSFileCoordinator().coordinate(writingItemAt: destination, options: .forReplacing, error: &coordinationError) { url in
      do { try data.write(to: url, options: .atomic) }
      catch { writeError = error }
    }
    if let error = coordinationError ?? writeError as NSError? { throw error }
  }

  static func uploadState(identifier: String) throws -> String {
    let url = try backupURL(identifier)
    let values = try url.resourceValues(forKeys: [.ubiquitousItemIsUploadedKey, .ubiquitousItemIsUploadingKey, .ubiquitousItemUploadingErrorKey])
    if let error = values.ubiquitousItemUploadingError { throw error }
    if values.ubiquitousItemIsUploaded == true { return "uploaded" }
    return values.ubiquitousItemIsUploading == true ? "uploading" : "pending"
  }
}
