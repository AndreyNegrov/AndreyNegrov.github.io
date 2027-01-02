const COMMANDS: &[&str] = &[
  "check_speech_available",
  "check_mic_permission",
  "request_mic_permission",
  "start_listening",
  "stop_listening",
  "abort_listening",
  "start_audio_record",
  "stop_audio_record",
  "cancel_audio_record",
  "haptic",
  "set_keep_screen_on",
  "get_insets",
  "exit_app",
];

fn main() {
  tauri_plugin::Builder::new(COMMANDS)
    .android_path("android")
    .build();
}
