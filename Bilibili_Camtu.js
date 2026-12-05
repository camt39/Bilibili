// Bilibili No Ads + 1080P60/4K (UGC)
// Shadowrocket / Surge

(() => {
  const url = $request.url || "";
  if (!$response.body) return $done({});

  let obj;
  try {
    obj = JSON.parse($response.body);
  } catch (e) {
    return $done({});
  }

  // 1. Mở khóa 1080P High Bitrate / 4K (Video thường) & dọn trang Cá nhân
  if (url.includes("/x/v2/account/myinfo") || url.includes("/x/v2/account/mine")) {
    if (obj.data) {
      if (obj.data.vip) {
        obj.data.vip.type = 2;
        obj.data.vip.status = 1;
        obj.data.vip.due_date = 4102444800000;
        obj.data.vip.vip_pay_type = 1;
        obj.data.vip.theme_type = 0;
        if (obj.data.vip.label) {
          obj.data.vip.label.text = "年度大会员";
          obj.data.vip.label.label_theme = "annual_vip";
        }
      }
      if ("vip_type" in obj.data) obj.data.vip_type = 2;
      if ("vip_status" in obj.data) obj.data.vip_status = 1;

      delete obj.data.vip_section;
      delete obj.data.vip_section_v2;
      delete obj.data.vip_section_right;
      delete obj.data.live_tip;
      delete obj.data.answer;
    }
  }

  // 2. Chặn quảng cáo mở app (Splash)
  else if (url.includes("/x/v2/splash/list")) {
    if (obj.data) {
      obj.data.max_time = 0;
      obj.data.min_interval = 31536000;
      obj.data.pull_interval = 31536000;
      if (Array.isArray(obj.data.show)) obj.data.show = [];
      if (Array.isArray(obj.data.list)) {
        for (const item of obj.data.list) {
          item.duration = 0;
          item.begin_time = 2240150400;
          item.end_time = 2240150400;
        }
      }
    }
  }

  // 3. Chặn quảng cáo trang chủ (Feed)
  else if (url.includes("/x/v2/feed/index")) {
    if (obj.data && Array.isArray(obj.data.items)) {
      obj.data.items = obj.data.items.filter((item) => {
        if (!item) return false;
        if (item.ad_info || item.banner_item) return false;
        const goto = item.card_goto || "";
        const type = item.card_type || "";
        if (/^(ad_|banner|cm_)/.test(goto) || /(_ad|cm_|banner)/.test(type)) {
          return false;
        }
        return true;
      });
    }
  }

  // 4. Dọn tab thừa (Cửa hàng / Game)
  else if (url.includes("/x/resource/show/tab")) {
    if (obj.data) {
      if (Array.isArray(obj.data.bottom)) {
        obj.data.bottom = obj.data.bottom.filter(
          (i) => ![178, 179, 180].includes(i.id) && !/会员购|mall/i.test(i.name || i.uri || "")
        );
      }
      if (Array.isArray(obj.data.top)) {
        obj.data.top = obj.data.top.filter(
          (i) => !/游戏|game|vip/i.test(i.name || i.uri || "")
        );
      }
    }
  }

  // 5. Xóa skin sự kiện ép buộc
  else if (url.includes("/x/resource/show/skin")) {
    if (obj.data && obj.data.common_equip) {
      delete obj.data.common_equip;
    }
  }

  // 6. Chặn quảng cáo trang tìm kiếm
  else if (url.includes("/x/v2/search/square")) {
    if (Array.isArray(obj.data)) {
      obj.data = obj.data.filter((i) => i.type === "history");
    }
  }

  // 7. Chặn banner quảng cáo trong mục Anime & Phim
  else if (url.includes("/pgc/page/bangumi") || url.includes("/pgc/page/cinema/tab")) {
    if (obj.result && Array.isArray(obj.result.modules)) {
      obj.result.modules = obj.result.modules.filter(
        (m) => !/banner|tip|ad/i.test(m.style || "")
      );
    }
  }

  // 8. Chặn quảng cáo phòng Livestream
  else if (url.includes("/xlive/app-room/v1/index/getInfoByRoom")) {
    if (obj.data) {
      delete obj.data.activity_banner_info;
      if (obj.data.shopping_info) obj.data.shopping_info.is_show = 0;
    }
  }

  // 9. Chặn quảng cáo trong tab Động thái (Dynamic)
  else if (url.includes("/dynamic_svr/v1/dynamic_svr/dynamic_")) {
    if (obj.data && Array.isArray(obj.data.cards)) {
      obj.data.cards = obj.data.cards.filter(
        (c) => !(c.extra && c.extra.is_ad === 1) && !(c.desc && c.desc.orig_type === 0)
      );
    }
  }

  $done({ body: JSON.stringify(obj) });
})();
