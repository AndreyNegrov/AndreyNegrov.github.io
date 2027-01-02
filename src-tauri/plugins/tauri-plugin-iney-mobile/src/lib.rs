use serde::{Deserialize, Serialize};
use tauri::{
  plugin::{Builder, TauriPlugin},
  AppHandle, Manager, Runtime,
};

#[cfg(mobile)]
use tauri::plugin::PluginHandle;

#[cfg(target_os = "android")]
const PLUGIN_IDENTIFIER: &str = "com.iney.rubicon.mobile";

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeechAvailability {
  pub available: bool,
  pub has_recorder: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PermissionStatus {
  pub state: String,
  #[serde(default)]
  pub granted: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StartListeningRequest {
  #[serde(default = "default_lang")]
  pub language: String,
  #[serde(default)]
  pub prefer_offline: bool,
}

fn default_lang() -> String {
  "en-US".to_string()
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OkResponse {
  pub ok: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioRecordResult {
  pub ok: bool,
  #[serde(default)]
  pub base64: String,
  #[serde(default)]
  pub mime_type: String,
  #[serde(default)]
  pub duration_ms: u64,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HapticRequest {
  pub kind: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KeepScreenRequest {
  pub enabled: bool,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InsetsResponse {
  pub top: i32,
  pub bottom: i32,
  pub ime: i32,
}

pub struct IneyMobile<R: Runtime> {
  #[cfg(mobile)]
  handle: PluginHandle<R>,
  #[cfg(not(mobile))]
  _marker: std::marker::PhantomData<R>,
}

impl<R: Runtime> IneyMobile<R> {
  pub fn check_speech_available(&self) -> Result<SpeechAvailability, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("checkSpeechAvailable", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(SpeechAvailability {
        available: false,
        has_recorder: false,
      })
    }
  }

  pub fn check_mic_permission(&self) -> Result<PermissionStatus, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("checkMicPermission", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(PermissionStatus {
        state: "prompt".into(),
        granted: false,
      })
    }
  }

  pub fn request_mic_permission(&self) -> Result<PermissionStatus, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("requestMicPermission", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(PermissionStatus {
        state: "denied".into(),
        granted: false,
      })
    }
  }

  pub fn start_listening(&self, req: StartListeningRequest) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("startListening", req)
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      let _ = req;
      Ok(OkResponse { ok: false })
    }
  }

  pub fn stop_listening(&self) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("stopListening", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(OkResponse { ok: false })
    }
  }

  pub fn abort_listening(&self) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("abortListening", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(OkResponse { ok: false })
    }
  }

  pub fn start_audio_record(&self) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("startAudioRecord", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(OkResponse { ok: false })
    }
  }

  pub fn stop_audio_record(&self) -> Result<AudioRecordResult, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("stopAudioRecord", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(AudioRecordResult::default())
    }
  }

  pub fn cancel_audio_record(&self) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("cancelAudioRecord", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(OkResponse { ok: false })
    }
  }

  pub fn haptic(&self, req: HapticRequest) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("haptic", req)
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      let _ = req;
      Ok(OkResponse { ok: false })
    }
  }

  pub fn set_keep_screen_on(&self, req: KeepScreenRequest) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("setKeepScreenOn", req)
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      let _ = req;
      Ok(OkResponse { ok: false })
    }
  }

  pub fn get_insets(&self) -> Result<InsetsResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("getInsets", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(InsetsResponse::default())
    }
  }

  pub fn exit_app(&self) -> Result<OkResponse, String> {
    #[cfg(mobile)]
    {
      self
        .handle
        .run_mobile_plugin("exitApp", ())
        .map_err(|e| e.to_string())
    }
    #[cfg(not(mobile))]
    {
      Ok(OkResponse { ok: false })
    }
  }
}

#[tauri::command]
fn check_speech_available<R: Runtime>(app: AppHandle<R>) -> Result<SpeechAvailability, String> {
  app.state::<IneyMobile<R>>().check_speech_available()
}

#[tauri::command]
fn check_mic_permission<R: Runtime>(app: AppHandle<R>) -> Result<PermissionStatus, String> {
  app.state::<IneyMobile<R>>().check_mic_permission()
}

#[tauri::command]
fn request_mic_permission<R: Runtime>(app: AppHandle<R>) -> Result<PermissionStatus, String> {
  app.state::<IneyMobile<R>>().request_mic_permission()
}

#[tauri::command]
fn start_listening<R: Runtime>(
  app: AppHandle<R>,
  language: Option<String>,
  prefer_offline: Option<bool>,
) -> Result<OkResponse, String> {
  app.state::<IneyMobile<R>>().start_listening(StartListeningRequest {
    language: language.unwrap_or_else(default_lang),
    prefer_offline: prefer_offline.unwrap_or(false),
  })
}

#[tauri::command]
fn stop_listening<R: Runtime>(app: AppHandle<R>) -> Result<OkResponse, String> {
  app.state::<IneyMobile<R>>().stop_listening()
}

#[tauri::command]
fn abort_listening<R: Runtime>(app: AppHandle<R>) -> Result<OkResponse, String> {
  app.state::<IneyMobile<R>>().abort_listening()
}

#[tauri::command]
fn start_audio_record<R: Runtime>(app: AppHandle<R>) -> Result<OkResponse, String> {
  app.state::<IneyMobile<R>>().start_audio_record()
}

#[tauri::command]
fn stop_audio_record<R: Runtime>(app: AppHandle<R>) -> Result<AudioRecordResult, String> {
  app.state::<IneyMobile<R>>().stop_audio_record()
}

#[tauri::command]
fn cancel_audio_record<R: Runtime>(app: AppHandle<R>) -> Result<OkResponse, String> {
  app.state::<IneyMobile<R>>().cancel_audio_record()
}

#[tauri::command]
fn haptic<R: Runtime>(app: AppHandle<R>, kind: String) -> Result<OkResponse, String> {
  app.state::<IneyMobile<R>>().haptic(HapticRequest { kind })
}

#[tauri::command]
fn set_keep_screen_on<R: Runtime>(app: AppHandle<R>, enabled: bool) -> Result<OkResponse, String> {
  app
    .state::<IneyMobile<R>>()
    .set_keep_screen_on(KeepScreenRequest { enabled })
}

#[tauri::command]
fn get_insets<R: Runtime>(app: AppHandle<R>) -> Result<InsetsResponse, String> {
  app.state::<IneyMobile<R>>().get_insets()
}

#[tauri::command]
fn exit_app<R: Runtime>(app: AppHandle<R>) -> Result<OkResponse, String> {
  app.state::<IneyMobile<R>>().exit_app()
}

pub fn init<R: Runtime>() -> TauriPlugin<R> {
  Builder::new("iney-mobile")
    .invoke_handler(tauri::generate_handler![
      check_speech_available,
      check_mic_permission,
      request_mic_permission,
      start_listening,
      stop_listening,
      abort_listening,
      start_audio_record,
      stop_audio_record,
      cancel_audio_record,
      haptic,
      set_keep_screen_on,
      get_insets,
      exit_app,
    ])
    .setup(|app, api| {
      #[cfg(target_os = "android")]
      let handle = api.register_android_plugin(PLUGIN_IDENTIFIER, "IneyMobilePlugin")?;
      #[cfg(target_os = "ios")]
      let handle = api.register_ios_plugin(init_plugin_iney_mobile)?;
      #[cfg(not(mobile))]
      let _ = api;

      app.manage(IneyMobile {
        #[cfg(mobile)]
        handle,
        #[cfg(not(mobile))]
        _marker: std::marker::PhantomData,
      });
      Ok(())
    })
    .build()
}
