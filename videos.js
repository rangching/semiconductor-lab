// ============================================================
//  影片連結（由 site_writeback.py 自動回寫，也可以手動改）
//  youtube ：影片 ID 或網址      short  ：直式重點版（Shorts）ID
//  duration：片長 "6:35"          sections：各小節開始秒數（數量＝小節數），null 用 content.js 預估
//  noVoice ：無旁白版 ID          mp4    ：自架 MP4（沒有 YouTube 時才用）
// ============================================================

window.SERIES_PLAYLIST = "https://www.youtube.com/playlist?list=PLDYEtWPxVKIA"; // 系列播放清單網址（公開或不公開後才填）
window.SERIES_TRAILER = "";  // 系列前導片 ID（延續型系列）

window.VIDEO_LINKS = {
  u01: { youtube: "FXsKIQQ5EmU", mp4: "", duration: "14:05", sections: [62.1, 164, 286.6, 407.4, 534.8, 740], noVoice: "", short: "" },
  u02: { youtube: "f7mlFB0R-kQ", mp4: "", duration: "14:43", sections: [51.5, 194.1, 292.8, 412.2, 519.4, 648.1], noVoice: "", short: "" },
  u03: { youtube: "hGadeGWw4UY", mp4: "", duration: "14:55", sections: [50.5, 155.5, 264.4, 423.1, 561.4, 683], noVoice: "", short: "" },
  u04: { youtube: "_lhEyx9Wl4I", mp4: "", duration: "14:47", sections: [61.1, 175.8, 270.1, 420.9, 527.5, 690.6], noVoice: "", short: "" },
  u05: { youtube: "NjZj_cQd2ec", mp4: "", duration: "14:50", sections: [52.1, 143.3, 236.5, 377.4, 500, 672.9], noVoice: "", short: "" },
  u06: { youtube: "c9Rv4-d2RY4", mp4: "", duration: "14:55", sections: [64.9, 166.5, 281.1, 406.4, 551.3, 687.9], noVoice: "", short: "" },
  u07: { youtube: "4q3NS2f1jn0", mp4: "", duration: "14:54", sections: [55.1, 173.5, 296.5, 458, 604.8, 724.8], noVoice: "", short: "" },
  u08: { youtube: "H-kNdxQVizg", mp4: "", duration: "15:00", sections: [63.5, 176.8, 280, 396.9, 559.6, 670.4], noVoice: "", short: "" },
  u09: { youtube: "pwoq6fqZ9mA", mp4: "", duration: "14:58", sections: [66.8, 176.2, 348.2, 471.7, 646, 767.3], noVoice: "", short: "" },
  u10: { youtube: "5URJy3TqzOs", mp4: "", duration: "14:51", sections: [74.9, 189.8, 360.2, 482.8, 643.1, 765.9], noVoice: "", short: "" },
  u11: { youtube: "fJXBWHbmiyo", mp4: "", duration: "14:43", sections: [65.5, 182.7, 292, 392.1, 567.7, 723.2], noVoice: "", short: "" },
  u12: { youtube: "byyPzsXCTXk", mp4: "", duration: "15:20", sections: [65.1, 175.6, 304.9, 429.1, 553.6, 758.4], noVoice: "", short: "" }
};
