// Bilibili International (biliintl.com) - No Ads & Client VIP Flags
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

  // 1. Gắn cờ VIP / Premium phía client (tài khoản & trang Cá nhân)
  if (
    url.includes("/user/info") ||
    url.includes("/account/mine") ||
    url.includes("/app/mine") ||
    url.includes("/app/myinfo") ||
    url.includes("/vip/info")
  ) {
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

  // 2. Chặn quảng cáo màn hình chờ (Splash)
  else if (url.includes("/splash")) {
    if (obj.data) {
      if (Array.isArray(obj.data.list)) obj.data.list = [];
      if (Array.isArray(obj.data.show)) obj.data.show = [];
      if (Array.isArray(obj.data.items)) obj.data.items = [];
      obj.data.max_time = 0;
      obj.data.min_interval = 31536000;
    }
  }

  // 3. Chặn thẻ quảng cáo & banner trên Trang chủ (Feed / Home)
  else if (url.includes("/feed") || url.includes("/home") || url.includes("/tab")) {
    if (obj.data) {
      if (Array.isArray(obj.data.items)) {
        obj.data.items = obj.data.items.filter((item) => {
          if (!item) return false;
          if (item.ad_info || item.is_ad || item.banner_item) return false;
          const style = String(item.card_type || item.style || item.module_type || "");
          if (/ad|banner|promo|cm_/i.test(style)) return false;
          return true;
        });
      }
      if (Array.isArray(obj.data.cards)) {
        obj.data.cards = obj.data.cards.filter(
          (c) => c && !c.ad_info && !c.is_ad && !/ad|banner|promo/i.test(String(c.type || c.card_type || ""))
        );
      }
    }
  }

  // 4. Xóa quảng cáo trong trang xem video / tìm kiếm
  else if (url.includes("/search") || url.includes("/view") || url.includes("/season")) {
    if (obj.data) {
      delete obj.data.ad_info;
      delete obj.data.ads;
      delete obj.data.banner;
      if (Array.isArray(obj.data.ad_list)) obj.data.ad_list = [];
    }
  }

  $done({ body: JSON.stringify(obj) });
})();
