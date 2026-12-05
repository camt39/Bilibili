// Bilibili International (biliintl.com) - No Ads + Unlock Client PlayURL VIP Flags
// Shadowrocket / Surge (@camtu)

(() => {
  const url = $request.url || "";
  if (!$response.body) return $done({});

  let obj;
  try {
    obj = JSON.parse($response.body);
  } catch (e) {
    return $done({});
  }

  const isAdItem = (item) => {
    if (!item || typeof item !== "object") return false;
    if (item.ad_info || item.is_ad || item.banner_item || item.ad_card) return true;
    const tag = String(item.card_type || item.card_goto || item.style || item.module_type || "");
    return /(^ad_|_ad$|banner|promo|cm_|sponsor)/i.test(tag);
  };

  // 1. Tài khoản & Trang cá nhân
  if (url.includes("/account/myinfo") || url.includes("/account/mine")) {
    if (obj.data) {
      if (obj.data.vip) {
        obj.data.vip.type = 2;
        obj.data.vip.status = 1;
        obj.data.vip.due_date = 4102444800000;
        obj.data.vip.vip_pay_type = 1;
      }
      if ("vip_type" in obj.data) obj.data.vip_type = 2;
      if ("vip_status" in obj.data) obj.data.vip_status = 1;
      if ("is_vip" in obj.data) obj.data.is_vip = true;
      if ("is_premium" in obj.data) obj.data.is_premium = true;
      delete obj.data.vip_banner;
      delete obj.data.vip_section;
    }
  }

  // 2. Gỡ cờ khóa VIP ở danh sách độ phân giải video (/playurl/player & /ogv/playurl)
  else if (url.includes("/playurl")) {
    const play = obj.data && (obj.data.playurl || obj.data);
    if (play) {
      if ("vip_status" in play) play.vip_status = 1;
      if ("vip_type" in play) play.vip_type = 2;
      if ("is_preview" in play) play.is_preview = 0;

      if (Array.isArray(play.stream_list)) {
        for (const s of play.stream_list) {
          if (s && s.stream_info) {
            s.stream_info.need_vip = false;
            s.stream_info.need_login = false;
            if ("display_desc" in s.stream_info && typeof s.stream_info.display_desc === "string") {
              s.stream_info.display_desc = s.stream_info.display_desc.replace(/\s*VIP/gi, "");
            }
          }
        }
      }
    }
  }

  // 3. Trang chủ & Tab Opus
  else if (url.includes("/feed/home") || url.includes("/opus/home")) {
    if (obj.data) {
      if (Array.isArray(obj.data.items)) {
        obj.data.items = obj.data.items.filter((i) => !isAdItem(i));
      }
      if (Array.isArray(obj.data.cards)) {
        obj.data.cards = obj.data.cards.filter((i) => !isAdItem(i));
      }
      delete obj.data.ad_info;
    }
  }

  // 4. Trang xem video & Video đề xuất
  else if (url.includes("/view/aggregation") || url.includes("/recommend/relates")) {
    if (obj.data) {
      delete obj.data.ad_info;
      delete obj.data.ads;
      delete obj.data.banner;
      if (Array.isArray(obj.data.ad_list)) obj.data.ad_list = [];
      if (Array.isArray(obj.data.relates)) {
        obj.data.relates = obj.data.relates.filter((i) => !isAdItem(i));
      }
      if (Array.isArray(obj.data.items)) {
        obj.data.items = obj.data.items.filter((i) => !isAdItem(i));
      }
    }
  }

  $done({ body: JSON.stringify(obj) });
})();
