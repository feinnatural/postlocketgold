// Locket V4: combined local handlers from the preceding self-host version.
// Routes by request URL and phase; no network client, persistent storage or logging.
(function () {
  var url = typeof $request !== 'undefined' && $request ? String($request.url || '') : '';
  var responsePhase = typeof $response !== 'undefined' && !!$response;
  if (/^https:\/\/api\.revenuecat\.com\/.+\/(receipts|subscribers\/[^/?]+)(\?.*)?$/.test(url) && responsePhase) {
    // Adapted from itsduyah/ModuleIOS, LocketGoldVer1/Locket.js.
    // Local response processing only. No network requests or persistent storage.
    (function () {
        try {
            const headers = $request.headers || {};
            const uaKey = Object.keys(headers).find(k => k.toLowerCase() === 'user-agent');
            const ua = uaKey ? String(headers[uaKey]) : '';
            if (!/^Locket(?:[\/\s]|$)/i.test(ua)) return $done({});

            if (typeof $response.body !== 'string') return $done({});
            const data = JSON.parse($response.body);
            const subscriber = data && data.subscriber;
            if (!subscriber || !subscriber.subscriptions || !subscriber.entitlements ||
                typeof subscriber.subscriptions !== 'object' ||
                typeof subscriber.entitlements !== 'object' ||
                Array.isArray(subscriber.subscriptions) || Array.isArray(subscriber.entitlements)) {
                return $done({});
            }

            const product = 'com.locket02.premium.yearly';
            const expiry = '2099-12-18T01:04:17Z';
            const purchased = '2026-11-21T05:04:17Z';
            subscriber.subscriptions[product] = {
                is_sandbox: false,
                ownership_type: 'PURCHASED',
                billing_issues_detected_at: null,
                period_type: 'normal',
                expires_date: expiry,
                grace_period_expires_date: null,
                unsubscribe_detected_at: null,
                original_purchase_date: '2026-11-21T05:04:18Z',
                purchase_date: purchased,
                store: 'app_store'
            };
            subscriber.entitlements.Gold = {
                grace_period_expires_date: null,
                purchase_date: purchased,
                product_identifier: product,
                expires_date: expiry
            };
            return $done({body: JSON.stringify(data)});
        } catch (_) {
            return $done({});
        }
    })();
    return;
  }
  if (/^https:\/\/api\.revenuecat\.com\/.+\/(receipts|subscribers)(\/|\?|$)/.test(url) && !responsePhase) {
    // Adapted from itsduyah/ModuleIOS, LocketGoldVer1/Locket2.js.
    // Local request header processing only; restricted to Locket User-Agent.
    (function () {
        try {
            const original = $request.headers || {};
            const uaKey = Object.keys(original).find(k => k.toLowerCase() === 'user-agent');
            const ua = uaKey ? String(original[uaKey]) : '';
            if (!/^Locket(?:[\/\s]|$)/i.test(ua)) return $done({});
            const headers = Object.assign({}, original);
            for (const key of Object.keys(headers)) {
                if (key.toLowerCase() === 'x-revenuecat-etag') delete headers[key];
            }
            return $done({headers: headers});
        } catch (_) {
            return $done({});
        }
    })();
    return;
  }
  if (/^https:\/\/firebaseremoteconfig\.googleapis\.com\/v1\/projects\/locket-4252a\//.test(url)) {
    // Local, allowlisted V4-style configuration. No network, storage, or logging.
    (function () {
      try {
        if (!/^https:\/\/firebaseremoteconfig\.googleapis\.com\/v1\/projects\/locket-4252a\//.test(String($request.url || ''))) return $done({});
        // Request phase: remove only the conditional cache header, on the official fetch endpoint.
        if (typeof $response === 'undefined' || !$response) {
          if (!String($request.url || '').split('?')[0].endsWith('/namespaces/firebase:fetch')) return $done({});
          var headers = Object.assign({}, $request.headers || {});
          var changed = false;
          Object.keys(headers).forEach(function (key) { if (key.toLowerCase() === 'if-none-match') { delete headers[key]; changed = true; } });
          return $done(changed ? {headers:headers} : {});
        }
        var data = JSON.parse($response.body);
        if (!data || !data.entries || typeof data.entries !== 'object' || Array.isArray(data.entries) || data.state !== 'UPDATE') return $done({});
        var e = data.entries;
        function read(k, fallback) { try { var v = JSON.parse(e[k]); return v && typeof v === 'object' ? v : fallback; } catch (_) { return fallback; } }
        function merge(k, v) { var old = read(k, {}); if (Array.isArray(old)) old = {}; e[k] = JSON.stringify(Object.assign(old, v)); }
        function enable(keys) { keys.split(' ').forEach(function (k) { e[k] = 'true'; }); }
        function gates(k, keys) { var o = {}; keys.split(' ').forEach(function (x) { o[x] = 'enabled'; }); merge(k, o); }

        // Camera effects: chọn bật/tắt từng effect và đặt mặc định
        var cameraEffectConfig = {
          default_effect: 'none',
          enabled: {
            none: true,
            vintage: true,
            film_grain: true,
            warm: true,
            cool: true,
            bw: true,
            soft_glow: true,
            vignette: true,
            vhs: true,
            disposable: true,
            fisheye: false,
            vivid: true
          }
        };
        var cameraEffectCatalog = [
          {id: 'none', name: 'Original', type: 'none', intensity: 0},
          {id: 'vintage', name: 'Vintage', type: 'filter', filter: 'CIPhotoEffectInstant', intensity: 0.8},
          {id: 'film_grain', name: 'Film Grain', type: 'filter', filter: 'CIPhotoEffectTransfer', grain: 0.35, intensity: 0.75},
          {id: 'warm', name: 'Warm', type: 'filter', filter: 'CIPhotoEffectChrome', warmth: 0.3, intensity: 0.7},
          {id: 'cool', name: 'Cool', type: 'filter', filter: 'CIPhotoEffectProcess', warmth: -0.3, intensity: 0.7},
          {id: 'bw', name: 'B&W', type: 'filter', filter: 'CIPhotoEffectMono', intensity: 1.0},
          {id: 'soft_glow', name: 'Soft Glow', type: 'effect', filter: 'CIBloom', intensity: 0.5},
          {id: 'vignette', name: 'Vignette', type: 'effect', filter: 'CIVignette', intensity: 0.65},
          {id: 'vhs', name: 'VHS', type: 'effect', filter: 'CIPhotoEffectFade', grain: 0.5, intensity: 0.8},
          {id: 'disposable', name: 'Disposable', type: 'filter', filter: 'CIPhotoEffectInstant', warmth: 0.2, vignette: 0.4, intensity: 0.85},
          {id: 'fisheye', name: 'Fisheye', type: 'lens', filter: 'CIBumpDistortion', intensity: 0.5},
          {id: 'vivid', name: 'Vivid', type: 'filter', filter: 'CIColorControls', saturation: 1.25, contrast: 1.08, intensity: 0.8}
        ];
        var selectedEffects = cameraEffectCatalog.filter(function (fx) {
          return !!cameraEffectConfig.enabled[fx.id];
        });
        var selectedEffectIds = selectedEffects.map(function (fx) { return fx.id; });

        var core = 'app_icon_picker camera_roll camera_theme locket_views long_captions longer_video unlimited_friends profile_badge remove_ads video custom_widget_frames streak_recovery';
        var camera = 'camera_controls camera_controls_redesign camera_mode camera_mode_button camera_mode_picker camera_mode_selector camera_modes camera_presets camera_ultra_wide camera_viewfinder_controls camera_zoom camera_effects camera_effect_picker camera_filters camera_filter_picker filter_picker live_filters camera_luts countdown_timer timer self_timer grid_capture photobooth photo_booth photobooth_mode photobooth_camera photo_reply reply_moment_photo moment_photo_reply overlay_navigator overlay_picker';
        gates('feature_gates', core + ' ' + camera);
        gates('feature_gates_override', camera);
        enable('camera_roll_preview_enabled camera_roll_video_enabled camera_roll_video_upload_enabled internal_camera_roll_video_upload_enabled longer_camera_roll_videos_enabled video_sound_enabled microphone_enabled camera_microphone_enabled audio_session_deactivation_enabled zoom_enabled camera_timer_enabled self_timer_enabled countdown_timer_enabled photobooth_enabled photo_booth_enabled photobooth_camera_enabled grid_capture_enabled multishot_enabled reply_moment_photo_enabled photo_reply_enabled moment_photo_reply_enabled history_camera_reply_enabled camera_mode_button_enabled camera_mode_picker_enabled camera_mode_selector_enabled camera_modes_enabled camera_presets_enabled camera_ultra_wide_enabled camera_viewfinder_controls_enabled camera_volume_button_enabled camera_zoom_controls_enabled camera_zoom_enabled camera_effects_enabled camera_effect_picker_enabled camera_effects_selector_enabled camera_filters_enabled camera_filter_picker_enabled filter_picker_enabled live_filters_enabled camera_luts_enabled viewfinder_redesign_enabled zoom_controls_enabled layout_picker_enabled');
        enable('moment_views_enabled moment_views_v2 groups_enabled conversation_drafts_enabled calendar_rewind_enabled time_travel_rewind_v2_enabled rollcall_enabled rollcall_profile_button rollcall_profile_memories_enabled close_friends_enabled hide_friends_enabled custom_profile_pics profile_menu_v2_enabled profile_badge_visible lunar_new_year_app_icon_enabled widget_badge_enabled captions_enabled music_caption_enabled link_caption_enabled poll_caption_enabled review_caption_enabled weather_caption_enabled overlay_navigator_enabled overlay_picker_enabled');
        e.max_friends_count = '999999999';
        e.soft_friend_limit_threshold_count = '999999999';
        e.history_ads_mode = 'off';
        e.history_ads_prefetch_count = '0';
        e.history_ads_prefetch_immediate = 'false';
        e.sentry_sample_rate = '0';
        e.sentry_network_tracing = 'false';
        e.sentry_performance_tracking = 'false';
        merge('camera', {
          gold_max_duration: 30, goldMaxDuration: 30, max_duration: 30, maxDuration: 30,
          quality_mbps: 0.6, qualityMbps: 0.6, ultra_wide: true, ultraWide: true,
          telephoto: true, volume_button: true, flash_button: true,
          timer: true, self_timer: true, countdown_timer: true,
          effects_enabled: true, effectsEnabled: true,
          filters_enabled: true, filtersEnabled: true,
          default_effect: cameraEffectConfig.default_effect,
          defaultEffect: cameraEffectConfig.default_effect,
          effects: selectedEffectIds
        });
        merge('camera_roll', {gold_max_duration:30, goldMaxDuration:30, max_duration:30, maxDuration:30, video_max_duration:30, videoMaxDuration:30, trim_max_duration:30, trimMaxDuration:30, camera_roll_max_duration:30, quality_mbps:0.6, qualityMbps:0.6});
        merge('live_photos', {capture:true, video:true, viewing:true, catch_up:true});
        merge('streak_config', {minimum_recovery_count:0, minimum_display_count:0});
        e.camera_countdown_options = JSON.stringify([3,5,10]);
        e.camera_mode_options = JSON.stringify(['normal','dual','photobooth','video']);
        e.camera_modes_list = e.camera_mode_options;
        e.camera_effect_options = JSON.stringify(selectedEffectIds);
        e.camera_effects_list = e.camera_effect_options;
        e.camera_effects = JSON.stringify(selectedEffects);
        e.camera_filters = JSON.stringify(selectedEffects);

        // Decorative captions: no uploaded image, token or generateCaption request is read.
        // Preserve the official overlay list; append our own caption groups.
        var overlays = read('overlay_items', []);
        if (Array.isArray(overlays)) {
          var lines = [['today','SIUUUUUU!','🌿'],['smile','SIUUUUUU!','😊'],['coffee','SIUUUUUU!','☕'],['night','SIUUUUUU!','🌙'],['happy','SIUUUUUU!','✨']];
          var items = lines.map(function (p) { return {overlay_id:'caption:selfhost_'+p[0],source:'remote',caption:{type:'static_content',text:p[1],max_lines:1,text_color:'#FFFFFF',background:{colors:['#435C7A','#7089A5']},icon:{type:'emoji',data:p[2]}}}; });
          // Custom caption: hồi chiều trời mưa
          items.push({
            overlay_id: 'caption:selfhost_hoi_chieu_troi_mua',
            source: 'remote',
            caption: {
              type: 'static_content',
              text: 'cảm ơn anh đạt mixi',
              max_lines: 1,
              text_color: '#FFFFFF',
              background: { colors: ['#2C3E50', '#4CA1AF'] },
              icon: { type: 'emoji', data: '🌧️' },
              suggested_reactions: ['🌧️', '☔', '💧', '☁️']
            }
          });
          // Additional text-only Portugal caption; no icon or external asset.
          items.push({
            overlay_id: 'caption:selfhost_siu_portugal_text',
            source: 'remote',
            caption: {
              type: 'static_content',
              text: 'SIUUUUUU!',
              max_lines: 1,
              text_color: '#FFFFFF',
              background: { colors: ['#B3142E', '#146B45'] },
              suggested_reactions: ['🐐', '⚽', '🏆', '🔥']
            }
          });
          // Independent rendering tests; each uses its own ID and no user data.
          function siuVariant(id, colors, icon, extra) {
            var caption = {
              type: 'static_content', text: 'SIUUUUUU!', max_lines: 1,
              text_color: '#FFFFFF', background: {colors: colors},
              suggested_reactions: ['🐐', '⚽', '🏆', '🔥']
            };
            if (icon) caption.icon = icon;
            if (extra) Object.keys(extra).forEach(function (k) { caption[k] = extra[k]; });
            items.push({overlay_id: 'caption:selfhost_siu_' + id, source: 'remote', caption: caption});
          }
          // Keep the official Halloween icon as a known working comparison.
          siuVariant('locket_image_test', ['#B3142E', '#146B45'], {
            type: 'image', source: 'url',
            data: 'https://storage.googleapis.com/locket-public/journal_calendar_assets/holiday_indicators/halloween_indicator%403x.png'
          });
          // Creative variants; no external assets.
          siuVariant('goat', ['#141414', '#80601A'], {type: 'emoji', data: '🐐'});
          siuVariant('champion', ['#F6C344', '#A85D08'], {type: 'emoji', data: '🏆'}, {text_color: '#201500'});
          siuVariant('football_symbol', ['#124E32', '#219653'], {type: 'sf_symbol', data: 'soccerball', color: '#FFFFFF'});
          siuVariant('fire', ['#A10D22', '#FF702A'], {type: 'emoji', data: '🔥'});
          siuVariant('snow', ['#183A70', '#407AB5'], {type: 'sf_symbol', data: 'snowflake', color: '#FFFFFF'}, {effect: 'snow'});
          siuVariant('portugal_flag', ['#146B45', '#B3142E'], {type: 'emoji', data: '🇵🇹'});
          // Keep the existing custom captions, without any CR7 image URLs.
          var groups = [{section:'Self-host captions', items:items}];

          // Experimental effects: these names are not confirmed by Locket.
          // Separate group and unique icons make it easy to compare results.
          items = [];
          var effects = [
            ['confetti', '🎉'], ['fireworks', '🎆'], ['hearts', '💕'],
            ['rain', '🌧️'], ['sparkles', '✨'], ['stars', '⭐'],
            ['bubbles', '🫧'], ['leaves', '🍂'], ['petals', '🌸'],
            ['fire', '🔥'], ['lightning', '⚡']
          ];
          effects.forEach(function (p) {
            siuVariant('effect_test_' + p[0], ['#B3142E', '#146B45'],
              {type:'emoji', data:p[1]}, {effect:p[0]});
          });
          groups.push({section:'SIU - Effect tests', items:items});

          // Eight decorative themes, with no additional hosted assets.
          items = [];
          siuVariant('theme_portugal_glass', ['#146B4566','#B3142E66'],
            {type:'emoji',data:'🇵🇹'}, {background:{colors:['#146B4566','#B3142E66'],material_blur:'regular'}});
          siuVariant('theme_golden_goat', ['#594000','#D4AF37','#8D681B'], {type:'emoji',data:'🐐'});
          siuVariant('theme_fire', ['#AD0808','#FF9400'], {type:'emoji',data:'🔥'});
          siuVariant('theme_galaxy', ['#090B26','#5636A5','#BD60CB'], {type:'emoji',data:'🌌'});
          siuVariant('theme_ice', ['#0E497B','#82CFE8'], {type:'emoji',data:'❄️'}, {effect:'snow'});
          siuVariant('theme_champions', ['#080B36','#2636B5','#735AF5'], {type:'emoji',data:'🏆'});
          siuVariant('theme_neon', ['#FF0080','#7138FF','#00BBBE'], {type:'emoji',data:'⚡'});
          siuVariant('theme_live', ['#252525','#454545'], {type:'emoji',data:'🔴'});
          groups.push({section:'SIU - Themes', items:items});

          // Five translucent glass backgrounds, using the schema seen in V4.
          items = [];
          [
            ['ultra_thin','33','🫧'], ['thin','55','💧'],
            ['regular','77','🧊'], ['thick','99','💎'], ['ultra_thick','BB','👑']
          ].forEach(function (p) {
            var colors = ['#146B45' + p[1], '#B3142E' + p[1]];
            siuVariant('glass_' + p[0], colors, {type:'emoji',data:p[2]},
              {background:{colors:colors,material_blur:p[0]}});
          });
          groups.push({section:'SIU - Glass', items:items});

          // Replace only our groups, preserving official captions unchanged.
          var groupNames = groups.map(function (g) { return g.section; });
          overlays = overlays.filter(function (g) { return !g || groupNames.indexOf(g.section) === -1; });
          groups.forEach(function (g) { overlays.push(g); });
          e.overlay_items = JSON.stringify(overlays);
        }
        // No replacement of storage buckets, API URLs, location, contacts, or token settings.
        // On old cached configurations remove known custom entries (without reading images).
        delete e.feature_discovery_popup_config;
        return $done({body:JSON.stringify(data)});
      } catch (_) { return $done({}); }
    })();
    return;
  }
  $done({});
})();
