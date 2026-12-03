Pod::Spec.new do |s|
  s.name = 'LocalIntelligence'
  s.version = '0.1.0'
  s.summary = 'Local AI and speech feasibility prototype'
  s.description = s.summary
  s.author = 'Savingsail'
  s.license = { :type => 'MIT' }
  s.homepage = 'https://example.com'
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.source = { :git => '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.frameworks = 'Speech', 'AVFoundation'
  s.source_files = '**/*.{h,m,swift}'
end
