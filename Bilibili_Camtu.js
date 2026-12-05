// Bilibili International (biliintl.com) - Clean No Ads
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

  if (url.includes("/account/myinfo") || url.includes("/account/mine")) {
    if (obj.data) {
      delete obj.data.vip_banner;
      delete obj.data.vip_section;
    }
  } else if (url.includes("/feed/home") || url.includes("/opus/home")) {
    if (obj.data) {
      if (Array.isArray(obj.data.items)) obj.data.items = obj.data.items.filter((i) => !isAdItem(i));
      if (Array.isArray(obj.data.cards)) obj.data.cards = obj.data.cards.filter((i) => !isAdItem(i));
      delete obj.data.ad_info;
    }
  } else if (url.includes("/view/aggregation") || url.includes("/recommend/relates")) {
    if (obj.data) {
      delete obj.data.ad_info;
      delete obj.data.ads;
      delete obj.data.banner;
      if (Array.isArray(obj.data.ad_list)) obj.data.ad_list = [];
      if (Array.isArray(obj.data.relates)) obj.data.relates = obj.data.relates.filter((i) => !isAdItem(i));
      if (Array.isArray(obj.data.items)) obj.data.items = obj.data.items.filter((i) => !isAdItem(i));
    }
  }

  $done({ body: JSON.stringify(obj) });
})();
