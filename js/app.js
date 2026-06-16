
const params_data = {
  data_1: {
    temp: 27,
    strong: "強",
    tv_ch: 1,
    tv_name: "7:00 おはようジャパン<br>JHK",
    light: 6,
    lightcolor: "",
    lighttype: "さわやか",
    music_num: 0,
    music_tit: "朝のジャズ",
  },
  data_2: {
    temp: 28,
    strong: "中",
    tv_ch: 4,
    tv_name: "8:00 モーニング・朝<br>モズテレビ",
    light: 7,
    music_num: 1,
    music_tit: "朝食に聞くクラシック",
  },
  data_3: {
    temp: 28,
    strong: "中",
    tv_ch: 5,
    tv_name: "8:30 おはようジャパン<br>JHK",
    light: 6,
    music_num: 2,
    music_tit: "朝のジャズ",
  },
  data_4: {
    temp: 27,
    strong: "強",
    tv_ch: 1,
    tv_name: "7:00 おはようジャパン<br>JHK",
    light: 6,
    music_num: 3,
    music_tit: "朝のジャズ",
  },
  data_5: {
    temp: 27,
    strong: "強",
    tv_ch: 1,
    tv_name: "7:00 おはようジャパン<br>JHK",
    light: 6,
    music_num: 4,
    music_tit: "朝のジャズ",
  },
  data_6: {
    temp: 27,
    strong: "強",
    tv_ch: 1,
    tv_name: "7:00 おはようジャパン<br>JHK",
    light: 6,
    music_num: 5,
    music_tit: "朝のジャズ",
  },
  data_7: {
    temp: 27,
    strong: "強",
    tv_ch: 1,
    tv_name: "7:00 おはようジャパン<br>JHK",
    light: 6,
    music_num: 6,
    music_tit: "朝のジャズ",
  },
  data_8: {
    temp: 27,
    strong: "強",
    tv_ch: 1,
    tv_name: "7:00 おはようジャパン<br>JHK",
    light: 6,
    music_num: 7,
    music_tit: "朝のジャズ",
  },
};

const electro_power_data = [
  { used_power_num: 365, comp_num: "+63" },
  { used_power_num: 263, comp_num: "+61" },
  { used_power_num: 137, comp_num: "+20" },
  { used_power_num: 75, comp_num: "+60" },
  { used_power_num: 463, comp_num: "+43" },
  { used_power_num: 477, comp_num: "+23" },
  { used_power_num: 400, comp_num: "+55" },
  { used_power_num: 600, comp_num: "+79" },
  { used_power_num: 300, comp_num: "+145" },
  { used_power_num: 422, comp_num: "+124" },
  { used_power_num: 475, comp_num: "+189" },
];

const temps_data = [
  { temp: 22, time: 6 },
  { temp: 23, time: 9 },
  { temp: 25, time: 12 },
  { temp: 26, time: 15 },
  { temp: 24, time: 18 },
  { temp: 24, time: 21 },
  { temp: 22, time: 0 },
  { temp: 20, time: 3 },
];

const transition_types = [
  "random",
  "bars",
  "blinds",
  "blocks",
  "blocks2",
  "concentric",
  "slide",
  "warp",
  "zip",
  "bars3d",
  "blinds3d",
  "cube",
  "tiles3d",
  "turn",
];

let transition_type = "random";
let transtion_type_index = 0;

// Video element pool to avoid creating too many HW decoders.
// Keep at most 2 elements; prefer reusing existing element(s).
let videoPool = [];

function createVideoElement(url) {
  const video = document.createElement("video");
  video.setAttribute("playsinline", "");
  video.setAttribute("controls", "");
  video.autoplay = true;
  video.preload = "metadata";
  video.src = url;
  video.className = "video_player";
  return video;
}

function cleanupVideoPool() {
  videoPool.forEach((v) => {
    try {
      v.pause();
      v.removeAttribute("src");
      v.load();
      if (v.parentNode) v.parentNode.removeChild(v);
    } catch (e) {
      // ignore
    }
  });
  videoPool = [];
}

// Close video window but keep video elements until zoom-out transition finishes.
function closeVideoWindow(callback) {
  const app = document.querySelector(".video_app_content");
  if (!app) {
    if (typeof callback === "function") callback();
    return;
  }

  const playWindow = app.querySelector(".video_play_window");
  const inner = app.querySelector(".video_play_window_inner");

  // Start zoom-out by removing playing class
  app.classList.remove("playing");

  let handled = false;

  function finish() {
    if (handled) return;
    handled = true;
    // remove video elements and free decoders
    try {
      if (inner) inner.innerHTML = "";
      cleanupVideoPool();
    } catch (e) {}
    if (typeof callback === "function") callback();
  }

  if (playWindow) {
    // Wait for the transform transition to end. Use once listener and a fallback timeout.
    const onEnd = function (ev) {
      if (ev.propertyName === "transform" || ev.propertyName === "-webkit-transform") {
        finish();
      }
    };
    playWindow.addEventListener("transitionend", onEnd, { once: true });
    // Fallback: if transitionend doesn't fire, clean after 600ms
    setTimeout(finish, 600);
  } else {
    // No playWindow; just finish
    setTimeout(finish, 0);
  }
}

const homeScrollElement = document.querySelector(".home-scroll");
homeScrollElement.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
  e.preventDefault();
  homeScrollElement.scrollLeft += e.deltaY * 10;
});

function initSlider() {
  const slider = new flux.slider("#slider", {
    autoplay: false,
    pagination: false,
  });
  const obj = $(".thumbnail-list [role='tab']");
  obj.on("click", function (event) {
    obj.each((i, elem) => {
      elem.setAttribute("aria-selected", false);
    });
    this.setAttribute("aria-selected", true);
    const index = obj.index(this);
    slider.showImage(
      index,
      transition_type === "random" ? undefined : transition_type
    );
    event.preventDefault();
  });

  const selector = $("#transition_selection");
  selector.text(transition_types[transtion_type_index]);
  selector.on("click", function () {
    if (transtion_type_index < transition_types.length - 1) {
      transtion_type_index += 1;
    } else {
      transtion_type_index = 0;
    }
    transition_type = transition_types[transtion_type_index];
    selector.text(transition_type);
  });
}

function initVideoViewerEvent() {
  $("#video_nav").on("click", function (e) {
    let video_url = "";
    if ($(e.target).hasClass("thumb_video")) {
      video_url = $(e.target).data("video-url");
    } else {
      video_url = $(e.target).closest(".thumb_video").data("video-url");
    }
    const container = document.querySelector(".video_play_window_inner");

    // Ensure container exists
    if (!container) return;

    // Find existing video elements in the container
    const existing = Array.from(container.querySelectorAll("video"));

    // If no video exists, create one and append
    if (existing.length === 0) {
      const v = createVideoElement(video_url);
      container.innerHTML = "";
      container.appendChild(v);
      videoPool.push(v);
      return;
    }

    // If one exists, try to reuse it by switching src safely
    if (existing.length === 1) {
      const v = existing[0];
      try {
        v.pause();
        v.removeAttribute("src");
        v.load();
      } catch (e) {}
      v.src = video_url;
      v.autoplay = true;
      v.play().catch(() => {});
      if (videoPool.indexOf(v) === -1) videoPool.push(v);
      return;
    }

    // If more than 1 exist (shouldn't normally happen), remove extras keeping latest
    while (existing.length > 1) {
      const rem = existing.shift();
      try {
        rem.pause();
        rem.removeAttribute("src");
        rem.load();
        if (rem.parentNode) rem.parentNode.removeChild(rem);
      } catch (e) {}
    }
    const v = existing[0];
    try {
      v.pause();
      v.removeAttribute("src");
      v.load();
    } catch (e) {}
    v.src = video_url;
    v.autoplay = true;
    v.play().catch(() => {});
    videoPool = [v];
  });
}

$(document).on(
  "click",
  ".ctrl_btns li, .touchmonth_li, .chart_panel, .app_photo, .app_video",
  function (e) {
    if (this.className.indexOf("data_") !== -1) {
      $(".ctrl_btns li").removeClass("active");
      const datanum = $(this).attr("class");
      $(".app_temp .param_value em").text(params_data[datanum].temp);
      $(".app_temp .param_data ").text("冷房｜" + params_data[datanum].strong);
      $(".app_tv .param_value em").text(params_data[datanum].tv_ch);
      $(".app_tv .param_data em").text(params_data[datanum].tv_name);
      $(this).addClass("active");
    } else if (this.className.indexOf("touchmonth_li") !== -1) {
      const index_li = Number($(this).attr("id").replace("m", ""));
      if ($(".detail").hasClass("power_detail")) {
        const contaienr = document.querySelector(
          ".power_detail .chart_area_content"
        );
        const rect = contaienr.getBoundingClientRect();
        $(".tooltip")
          .css({ left: index_li * 61 + rect.left })
          .addClass("show");
        $(".tooltip .start_month").text(index_li);
        $(".tooltip .end_month").text(index_li + 1);
        $(".tooltip .used_power_num").text(
          electro_power_data[index_li - 1].used_power_num
        );
        $(".tooltip .comp_num").text(electro_power_data[index_li - 1].comp_num);
        $(".touchmonth_li").removeClass("active");
        $(this).addClass("active");
      } else if ($(".detail").hasClass("temp_detail")) {
        const contaienr = document.querySelector(
          ".temp_detail .chart_area_content"
        );
        const rect = contaienr.getBoundingClientRect();
        $(".tooltip")
          .css({ left: index_li * 79 + rect.left + 23 })
          .addClass("show");
        $(".tooltip .used_power_num").text(temps_data[index_li - 1].temp);
        $(".tooltip .times").text(temps_data[index_li - 1].time);
        $(".touchmonth_li").removeClass("active");
        $(this).addClass("active");
      }
    } else if (this.className.indexOf("chart_panel") !== -1) {
      const load_page =
        this.className.indexOf("chart_temp") === -1
          ? "./power_detail.html"
          : "./temp_detail.html";
      $(".detail_window_load_content")
        .empty()
        .load(load_page, function () {
          $(".detail_window").addClass("show");
        });
    } else if (this.className.indexOf("app_photo") !== -1) {
      $(".detail_window_load_content")
        .empty()
        .load("./photo_viewer.html", function () {
          if (window.innerWidth <= 480) {
            $.map($(".detail.photo_detail img"), function (element, i) {
              const path = $(element).attr("src");
              path = path.replace("img/photo", "img/photo-small");
              $(element).attr("src", path);
            });
          }
          $(".detail_window").addClass("show");
          initSlider();
        });
    } else if (this.className.indexOf("app_video") !== -1) {
      $(".detail_window_load_content")
        .empty()
        .load("./video_viewer.html", function () {
          $(".detail_window").addClass("show");
          initVideoViewerEvent();
        });
    }
  }
);

$(document).on("click", ".close_btn", function () {
  const hasVideo = document.querySelector(".video_app_content");
  if (hasVideo) {
    closeVideoWindow(function () {
      $(".detail_window").removeClass("show");
      $(".detail_window_load_content").empty();
    });
  } else {
    $(".detail_window").removeClass("show");
    $(".detail_window_load_content").empty();
  }
});
$(document).on("click", ".header_close_btn", function () {
  const hasVideo = document.querySelector(".video_app_content");
  const finishClose = function () {
    $(".detail_window").removeClass("show");
    $(".detail_window_load_content").empty();
    location.hash = "";
    $(".global_header").removeClass("hide_close");
  };
  if (hasVideo) {
    closeVideoWindow(finishClose);
  } else {
    finishClose();
  }
});

$(".app_home").on("click", function (e) {
  $(".global_header").addClass("hide_close");
  location.hash = "#id_ctrl";
});

$(document).on("change", "#transition_type", function () {
  transition_type = this.value;
});

$(document).on("click", "#video_nav .thumb_video", function () {
  $(".video_app_content").addClass("playing");
});

$(document).on("click", ".video_app_content .detail_close_btn", function () {
  // Close only the video play window, keep the video viewer UI.
  closeVideoWindow();
});

const worker = new Worker("./js/clock.js");
worker.addEventListener("message", function (e) {
  $("#meridian").text(e.data.meridian);
  $("time").text(e.data.timeString);
});

$(document).on("click", ".logo", function () {
  location.href = "index.html";
});

const homeWrapper = document.querySelector(".home-scroll");
const scrollButtons = document.querySelectorAll(".scroll-buttons .icon-button");
scrollButtons.forEach((button) => {
  button.addEventListener("click", (e) => {
    const moveDistance = e.target.classList.contains("scroll-prev")
      ? -window.innerWidth
      : window.innerWidth;

    homeWrapper.scrollBy({
      left: moveDistance,
    });
  });
});
homeWrapper.addEventListener("scrollend", (event) => {
  scrollButtons.forEach((button) => {
    button.setAttribute("aria-hidden", false);
  });
  if (homeWrapper.scrollLeft === 0) {
    document.querySelector(".scroll-prev").setAttribute("aria-hidden", true);
  } else if (
    homeWrapper.scrollLeft ===
    homeWrapper.scrollWidth - homeWrapper.clientWidth
  ) {
    document.querySelector(".scroll-next").setAttribute("aria-hidden", true);
  }
});
