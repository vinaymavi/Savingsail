# Savingsail feasibility setup

This is a minimal Expo development build for evaluating the proposed React Native and TypeScript stack on iPhone and iPad. It is not the approved Savingsail application. AI must remain local; speech privacy requirements and the final stack are still being decided.

## Run locally

Requirements: Node.js, npm, Xcode and CocoaPods. From this directory:

```sh
npm ci
npm run typecheck
npx expo prebuild --platform ios
npx expo run:ios
```

Start the development server later with `npm start`. Use `npx expo run:ios --device` to select a connected iPhone or iPad. The generated `ios/` directory is ignored and can be regenerated from the Expo configuration. Install the iOS simulator runtime through Xcode if needed.

For a physical device, connect and unlock it, trust the Mac if prompted, enable Developer Mode if requested, and select an Apple development team in Xcode's Signing & Capabilities. The `dev.savingsail.feasibility` bundle identifier is temporary; change it to an identifier available to your team if signing requires it. Account or team configuration is not included in this project.

The development client is included because Expo Go cannot load arbitrary custom Swift modules. The current test screen uses an Expo Swift module for Apple's on-device language model and English (India) on-device speech recognition. It saves no expenses and is not an approved implementation. Start the local development server with `npm start`, then open its development build on the phone. Microphone and speech permissions are requested when recording starts. Aurora and SQLite feasibility checks remain future work.

## Bottom sheets

Use `src/components/BottomSheet.tsx` for new bottom sheets. Pass visibility, a close handler and an accessible close label. Put feature-specific actions and content inside the sheet. Enable `keyboardAware` for text entry. The `customSurface` option is reserved for flows such as expense entry that provide their own expandable surface and drag handling.

## Project records

See [project context](ai-context/project-context.md), [decisions](ai-context/decisions.md), and [open questions](ai-context/open-questions.md). The original requirements and final stack remain open.
