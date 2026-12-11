// ============================================================
//  影片連結（由 site_writeback.py 自動回寫，也可以手動改）
//  youtube ：影片 ID 或網址      short  ：直式重點版（Shorts）ID
//  duration：片長 "6:35"          sections：各小節開始秒數（數量＝小節數），null 用 content.js 預估
//  noVoice ：無旁白版 ID          mp4    ：自架 MP4（沒有 YouTube 時才用）
// ============================================================

window.SERIES_PLAYLIST = "https://www.youtube.com/playlist?list=PLDYEtWPxVKIA"; // 系列播放清單網址（公開或不公開後才填）
window.SERIES_TRAILER = "";  // 系列前導片 ID（延續型系列）

window.VIDEO_LINKS = {
  u01: { youtube: "FXsKIQQ5EmU", mp4: "", duration: "14:05", sections: [0, 62.1, 164, 286.6, 407.4, 534.8, 740], noVoice: "", short: "" },
  u02: { youtube: "f7mlFB0R-kQ", mp4: "", duration: "14:43", sections: [0, 51.5, 194.1, 292.8, 412.2, 519.4, 648.1], noVoice: "", short: "" },
  u03: { youtube: "hGadeGWw4UY", mp4: "", duration: "14:55", sections: [0, 50.5, 155.5, 264.4, 423.1, 561.4, 683], noVoice: "", short: "" },
  u04: { youtube: "_lhEyx9Wl4I", mp4: "", duration: "14:47", sections: [0, 61.1, 175.8, 270.1, 420.9, 527.5, 690.6], noVoice: "", short: "" },
  u05: { youtube: "NjZj_cQd2ec", mp4: "", duration: "14:50", sections: [0, 52.1, 143.3, 236.5, 377.4, 500, 672.9], noVoice: "", short: "" },
  u06: { youtube: "c9Rv4-d2RY4", mp4: "", duration: "14:55", sections: [0, 64.9, 166.5, 281.1, 406.4, 551.3, 687.9], noVoice: "", short: "" },
  u07: { youtube: "", mp4: "", duration: "", sections: null, noVoice: "", short: "" },
  u08: { youtube: "", mp4: "", duration: "", sections: null, noVoice: "", short: "" },
  u09: { youtube: "", mp4: "", duration: "", sections: null, noVoice: "", short: "" },
  u10: { youtube: "", mp4: "", duration: "", sections: null, noVoice: "", short: "" },
  u11: { youtube: "", mp4: "", duration: "", sections: null, noVoice: "", short: "" },
  u12: { youtube: "", mp4: "", duration: "", sections: null, noVoice: "", short: "" }
};
