(function () {
  "use strict";

  var REFRESH_STEP_MINUTES = 45;
  var COST_PER_MINUTE = 1;

  var FLOW = [
    { no: 1, name: "立项", bot: "萧何", notify: true, decider: "负责机器人", plannedDuration: 40, plannedCost: 40, deliverables: ["立项说明", "需求清单"] },
    { no: 2, name: "方案和验收标准", bot: "张良", notify: true, decider: "用户", plannedDuration: 60, plannedCost: 60, deliverables: ["方案说明", "验收标准"] },
    { no: 3, name: "开发", bot: "韩信", notify: false, decider: "负责机器人", plannedDuration: 90, plannedCost: 90, deliverables: ["开发记录", "自测清单"] },
    { no: 4, name: "验收", bot: "张良", notify: true, decider: "用户", plannedDuration: 45, plannedCost: 45, deliverables: ["验收记录", "问题清单"] },
    { no: 5, name: "上线", bot: "韩信", notify: false, decider: "负责机器人", plannedDuration: 60, plannedCost: 60, deliverables: ["上线记录", "发布清单"] },
    { no: 6, name: "上线核对", bot: "张良", notify: true, decider: "负责机器人", plannedDuration: 30, plannedCost: 30, deliverables: ["核对记录"] },
    { no: 7, name: "关闭", bot: "萧何", notify: false, decider: "负责机器人", plannedDuration: 20, plannedCost: 20, deliverables: ["关闭记录"] }
  ];

  var ROBOTS = ["萧何", "张良", "韩信"];
  var ROBOT_ROLES = { "萧何": "立项 · 关闭", "张良": "方案 · 验收 · 核对", "韩信": "开发 · 上线" };

  var STATUS_TEXT = {
    completed: "已完成",
    in_progress: "进行中",
    waiting: "等用户确认",
    pending: "未开始"
  };

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function parseTime(text) {
    var parts = text.split(" ");
    var dateParts = parts[0].split("-").map(Number);
    var timeParts = parts[1].split(":").map(Number);
    return Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1]);
  }

  function formatTime(ms) {
    var d = new Date(ms);
    return (
      d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate()) +
      " " + pad2(d.getUTCHours()) + ":" + pad2(d.getUTCMinutes())
    );
  }

  function minutesBetween(startMs, endMs) {
    return Math.round((endMs - startMs) / 60000);
  }

  function costText(minutes) {
    var cost = minutes * COST_PER_MINUTE;
    var value = Number.isInteger(cost) ? String(cost) : cost.toFixed(1);
    return value + " 元";
  }

  function makeStep(status, opts) {
    var options = opts || {};
    return {
      status: status,
      start: options.start ? parseTime(options.start) : null,
      finish: options.finish ? parseTime(options.finish) : null,
      waitingSince: options.waitingSince ? parseTime(options.waitingSince) : null
    };
  }

  function createInstances() {
    var aNow = parseTime("2026-12-24 11:30");
    var bNow = parseTime("2026-12-24 11:45");
    var cNow = parseTime("2026-12-24 09:55");

    return [
      {
        key: "A", tab: "实例A", number: "XQ-2026-101", name: "整理书房收纳架",
        type: "开发", owner: "韩信", backup: "张良", budget: "300 元",
        startTime: "2026-12-24 09:00", dueTime: "2026-12-26 18:00",
        currentTime: aNow, lastRefresh: aNow, finished: false,
        steps: [
          makeStep("completed", { start: "2026-12-24 09:00", finish: "2026-12-24 09:40" }),
          makeStep("completed", { start: "2026-12-24 09:40", finish: "2026-12-24 10:40" }),
          makeStep("in_progress", { start: "2026-12-24 10:40" }),
          makeStep("pending"),
          makeStep("pending"),
          makeStep("pending"),
          makeStep("pending")
        ]
      },
      {
        key: "B", tab: "实例B", number: "XQ-2026-102", name: "给阳台换窗帘",
        type: "开发", owner: "张良", backup: "萧何", budget: "500 元",
        startTime: "2026-12-24 08:00", dueTime: "2026-12-27 18:00",
        currentTime: bNow, lastRefresh: bNow, finished: false,
        steps: [
          makeStep("completed", { start: "2026-12-24 08:00", finish: "2026-12-24 08:40" }),
          makeStep("completed", { start: "2026-12-24 08:40", finish: "2026-12-24 09:40" }),
          makeStep("completed", { start: "2026-12-24 09:40", finish: "2026-12-24 11:10" }),
          makeStep("waiting", { start: "2026-12-24 11:10", waitingSince: "2026-12-24 11:10" }),
          makeStep("pending"),
          makeStep("pending"),
          makeStep("pending")
        ]
      },
      {
        key: "C", tab: "实例C", number: "XQ-2026-103", name: "周末家庭聚餐筹备",
        type: "开发", owner: "萧何", backup: "韩信", budget: "200 元",
        startTime: "2026-12-24 09:00", dueTime: "2026-12-25 18:00",
        currentTime: cNow, lastRefresh: cNow, finished: false,
        steps: [
          makeStep("completed", { start: "2026-12-24 09:00", finish: "2026-12-24 09:40" }),
          makeStep("in_progress", { start: "2026-12-24 09:40" }),
          makeStep("pending"),
          makeStep("pending"),
          makeStep("pending"),
          makeStep("pending"),
          makeStep("pending")
        ]
      }
    ];
  }

  function activeStepIndex(inst) {
    for (var i = 0; i < inst.steps.length; i += 1) {
      if (inst.steps[i].status !== "completed") {
        return i;
      }
    }
    return -1;
  }

  function currentStepText(inst) {
    if (inst.finished) {
      return "第" + FLOW.length + "步，共" + FLOW.length + "步";
    }
    return "第" + (activeStepIndex(inst) + 1) + "步，共" + FLOW.length + "步";
  }

  function currentStatusText(inst) {
    if (inst.finished) {
      return "已完成";
    }
    var idx = activeStepIndex(inst);
    var step = inst.steps[idx];
    var def = FLOW[idx];
    if (step.status === "waiting") {
      return "等待用户确认（第" + (idx + 1) + "步 " + def.name + "）";
    }
    return "进行中（第" + (idx + 1) + "步 " + def.name + "）";
  }

  function advanceAfter(inst, idx, now) {
    var nextIdx = idx + 1;
    if (nextIdx >= FLOW.length) {
      inst.finished = true;
      return;
    }
    var nextDef = FLOW[nextIdx];
    var nextStep = inst.steps[nextIdx];
    if (nextDef.decider === "用户") {
      nextStep.status = "waiting";
      nextStep.start = now;
      nextStep.waitingSince = now;
    } else {
      nextStep.status = "in_progress";
      nextStep.start = now;
    }
  }

  function refreshInstance(inst) {
    if (inst.finished) {
      return false;
    }
    var nextTime = inst.currentTime + REFRESH_STEP_MINUTES * 60000;
    var idx = activeStepIndex(inst);

    if (idx === -1) {
      inst.finished = true;
      return false;
    }

    var step = inst.steps[idx];
    var def = FLOW[idx];

    inst.currentTime = nextTime;
    inst.lastRefresh = nextTime;

    if (step.status === "waiting") {
      step.status = "completed";
      step.finish = nextTime;
      step.waitingSince = null;
      advanceAfter(inst, idx, nextTime);
    } else if (step.status === "in_progress") {
      var elapsed = minutesBetween(step.start, nextTime);
      if (elapsed >= def.plannedDuration) {
        if (def.decider === "用户") {
          step.status = "waiting";
          step.waitingSince = nextTime;
        } else {
          step.status = "completed";
          step.finish = nextTime;
          advanceAfter(inst, idx, nextTime);
        }
      }
    }

    if (activeStepIndex(inst) === -1) {
      inst.finished = true;
    }
    return true;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildFields(inst, idx) {
    var def = FLOW[idx];
    var step = inst.steps[idx];
    var fields = [];

    if (step.status === "completed") {
      var actualMinutes = minutesBetween(step.start, step.finish);
      fields.push({ label: "节点预计用时", value: def.plannedDuration + " 分钟" });
      fields.push({ label: "节点实际用时", value: actualMinutes + " 分钟", accent: true });
      fields.push({ label: "节点开始时间", value: formatTime(step.start) });
      fields.push({ label: "节点完成时间", value: formatTime(step.finish) });
      fields.push({ label: "过程文档/交付物列表", list: def.deliverables });
      fields.push({ label: "节点预计费用", value: def.plannedCost + " 元" });
      fields.push({ label: "节点实际费用", value: costText(actualMinutes), accent: true });
      fields.push({ label: "对应机器人", value: def.bot });
      fields.push({ label: "是否通知负责机器人", value: def.notify ? "是" : "否" });
      fields.push({ label: "出现待确认问题时由谁定", value: def.decider });
    } else if (step.status === "in_progress" || step.status === "waiting") {
      var elapsed = minutesBetween(step.start, inst.currentTime);
      fields.push({ label: "节点预计用时", value: def.plannedDuration + " 分钟" });
      fields.push({ label: "节点已用时间", value: elapsed + " 分钟", accent: true });
      fields.push({ label: "节点开始时间", value: formatTime(step.start) });
      fields.push({ label: "节点预计费用", value: def.plannedCost + " 元" });
      fields.push({ label: "当前费用", value: costText(elapsed), accent: true });
      fields.push({ label: "对应机器人", value: def.bot });
      if (step.status === "waiting") {
        var waited = minutesBetween(step.waitingSince, inst.currentTime);
        fields.push({ label: "已等待用户确认时长", value: waited + " 分钟", accent: true });
      }
      fields.push({ label: "是否通知负责机器人", value: def.notify ? "是" : "否" });
      fields.push({ label: "出现待确认问题时由谁定", value: def.decider });
    } else {
      fields.push({ label: "节点预计用时", value: def.plannedDuration + " 分钟" });
      fields.push({ label: "节点预计费用", value: def.plannedCost + " 元" });
      fields.push({ label: "对应机器人", value: def.bot });
      fields.push({ label: "是否通知负责机器人", value: def.notify ? "是" : "否" });
      fields.push({ label: "出现待确认问题时由谁定", value: def.decider });
    }
    return fields;
  }

  var ICONS = {
    completed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>',
    in_progress: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
    waiting: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg>',
    pending: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="7"/></svg>'
  };

  var instances = createInstances();
  var instanceByKey = {};
  instances.forEach(function (inst) { instanceByKey[inst.key] = inst; });

  var activeKey = "A";
  var selectedIdx = activeStepIndex(instanceByKey[activeKey]);
  var drawerOpen = true;

  var tabsEl = document.getElementById("tabs");
  var sidebarInfoEl = document.getElementById("sidebar-info");
  var sidebarFootEl = document.getElementById("sidebar-foot");
  var laneGridEl = document.getElementById("lane-grid");
  var handoffSvgEl = document.getElementById("handoff-svg");
  var endNoticeEl = document.getElementById("end-notice");
  var drawerEl = document.getElementById("drawer");
  var drawerTitleEl = document.getElementById("drawer-title");
  var drawerBadgeEl = document.getElementById("drawer-badge");
  var drawerFieldsEl = document.getElementById("drawer-fields");
  var drawerCloseEl = document.getElementById("drawer-close");
  var chartEl = document.getElementById("chart");

  function renderTabs() {
    tabsEl.innerHTML = instances.map(function (inst) {
      var selected = inst.key === activeKey;
      return (
        '<button type="button" class="tab" role="tab" id="tab-' + inst.key + '"' +
        ' data-tab="' + inst.key + '" aria-controls="panel-' + inst.key + '"' +
        ' aria-selected="' + (selected ? "true" : "false") + '"' +
        ' tabindex="' + (selected ? "0" : "-1") + '">' + escapeHtml(inst.tab) + "</button>"
      );
    }).join("");
  }

  function renderSidebar(inst) {
    var items = [
      { label: "编号", value: inst.number },
      { label: "名称", value: inst.name },
      { label: "类型", value: inst.type },
      { label: "负责机器人", value: inst.owner },
      { label: "替补", value: inst.backup },
      { label: "预算", value: inst.budget },
      { label: "开始时间", value: inst.startTime },
      { label: "要求完成时间", value: inst.dueTime },
      { label: "当前状态", value: currentStatusText(inst), isStatus: true },
      { label: "走到第几步", value: currentStepText(inst) }
    ];
    sidebarInfoEl.innerHTML =
      '<h2 class="side-heading">实例信息</h2>' +
      '<dl class="info-list">' +
      items.map(function (item) {
        return (
          '<div class="info-row' + (item.isStatus ? " is-status" : "") + '">' +
          "<dt>" + escapeHtml(item.label) + "</dt>" +
          "<dd>" + escapeHtml(item.value) + "</dd>" +
          "</div>"
        );
      }).join("") +
      "</dl>";

    sidebarFootEl.innerHTML =
      '<span class="last-refresh">上次刷新时间：' + escapeHtml(formatTime(inst.lastRefresh)) + "</span>" +
      '<button type="button" class="refresh-btn" data-refresh="' + inst.key + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/></svg>' +
      "<span>刷新</span></button>";
  }

  function nodeMarkup(inst, idx) {
    var def = FLOW[idx];
    var step = inst.steps[idx];
    var selected = drawerOpen && idx === selectedIdx;
    return (
      '<button type="button" class="node-btn st-' + step.status + (selected ? " is-selected" : "") + '"' +
      ' data-step-index="' + idx + '"' +
      ' aria-pressed="' + (selected ? "true" : "false") + '"' +
      ' aria-label="第' + def.no + "步 " + escapeHtml(def.name) + "，对应机器人" + escapeHtml(def.bot) + "，" + STATUS_TEXT[step.status] +
      '">' +
      (selected ? '<span class="sel-flag">当前选中</span>' : "") +
      '<span class="node-dot">' + ICONS[step.status] + "</span>" +
      '<span class="node-no">第 ' + def.no + " 步</span>" +
      '<span class="node-name">' + escapeHtml(def.name) + "</span>" +
      '<span class="node-bot">' + escapeHtml(def.bot) + "</span>" +
      '<span class="node-status">' + ICONS[step.status] + STATUS_TEXT[step.status] + "</span>" +
      "</button>"
    );
  }

  function renderLane(inst) {
    var html = '<div class="lane-corner">机器人 \\ 步骤</div>';
    FLOW.forEach(function (def) {
      html +=
        '<div class="col-head">' +
        '<span class="col-no">第' + def.no + "步</span>" +
        '<span class="col-name">' + escapeHtml(def.name) + "</span>" +
        "</div>";
    });

    ROBOTS.forEach(function (robot, r) {
      html +=
        '<div class="lane-label" style="grid-column:1;grid-row:' + (r + 2) + '">' +
        "<strong>" + escapeHtml(robot) + "</strong>" +
        "<span>" + escapeHtml(ROBOT_ROLES[robot]) + "</span>" +
        "</div>";
      for (var col = 0; col < FLOW.length; col += 1) {
        var idx = col;
        var hasNode = FLOW[idx].bot === robot;
        var cls = "lane-cell" +
          (col === FLOW.length - 1 ? " col-last" : "") +
          (r === ROBOTS.length - 1 ? " row-last" : "");
        html +=
          '<div class="' + cls + '" style="grid-column:' + (col + 2) + ";grid-row:" + (r + 2) + '">' +
          (hasNode ? nodeMarkup(inst, idx) : "") +
          "</div>";
      }
    });

    laneGridEl.innerHTML = html;
    endNoticeEl.hidden = !inst.finished;
  }

  function renderDrawer(inst) {
    drawerEl.hidden = !drawerOpen;
    if (!drawerOpen) {
      return;
    }
    var def = FLOW[selectedIdx];
    var activeIdx = activeStepIndex(inst);
    var currentIdx = activeIdx === -1 ? FLOW.length - 1 : activeIdx;

    drawerTitleEl.textContent = "第" + def.no + "步 " + def.name;
    drawerBadgeEl.textContent = selectedIdx === currentIdx ? "当前选中" : "手动查看";
    drawerBadgeEl.className = "selected-badge" + (selectedIdx === currentIdx ? "" : " is-manual");

    var fields = buildFields(inst, selectedIdx);
    drawerFieldsEl.innerHTML = fields.map(function (field) {
      var valueHtml;
      if (field.list) {
        valueHtml =
          '<ul class="deliverable-list">' +
          field.list.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") +
          "</ul>";
      } else {
        valueHtml = escapeHtml(field.value);
      }
      return (
        '<div class="drawer-field">' +
        "<dt>" + escapeHtml(field.label) + "</dt>" +
        '<dd class="' + (field.accent ? "is-accent" : "") + '">' + valueHtml + "</dd>" +
        "</div>"
      );
    }).join("");
  }

  function drawHandoffLines() {
    var rect = chartEl.getBoundingClientRect();
    var w = rect.width;
    var h = rect.height;
    if (!w || !h) { return; }
    handoffSvgEl.setAttribute("viewBox", "0 0 " + w + " " + h);
    handoffSvgEl.setAttribute("width", w);
    handoffSvgEl.setAttribute("height", h);

    var inst = instanceByKey[activeKey];
    var dots = {};
    laneGridEl.querySelectorAll(".node-btn").forEach(function (btn) {
      var idx = Number(btn.getAttribute("data-step-index"));
      var dot = btn.querySelector(".node-dot");
      var dr = dot.getBoundingClientRect();
      dots[idx] = {
        cx: dr.left - rect.left + dr.width / 2,
        cy: dr.top - rect.top + dr.height / 2,
        r: dr.width / 2
      };
    });

    var paths = "";
    for (var i = 0; i < FLOW.length - 1; i += 1) {
      var a = dots[i];
      var b = dots[i + 1];
      if (!a || !b) { continue; }
      var completed = inst.steps[i].status === "completed";
      var startX = a.cx + a.r + 2;
      var startY = a.cy;
      var endX = b.cx - b.r - 4;
      var endY = b.cy;
      var d;
      if (Math.abs(startY - endY) < 1) {
        d = "M" + startX + " " + startY + " L" + endX + " " + endY;
      } else {
        var midX = (startX + endX) / 2;
        d = "M" + startX + " " + startY + " L" + midX + " " + startY +
            " L" + midX + " " + endY + " L" + endX + " " + endY;
      }
      paths +=
        '<path d="' + d + '" fill="none" stroke="' + (completed ? "#00685f" : "#5b7a80") +
        '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' +
        (completed ? "" : ' stroke-dasharray="5 4"') +
        ' marker-end="url(#handoff-arrow)" />';
    }

    handoffSvgEl.innerHTML =
      '<defs><marker id="handoff-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M1 1 L9 5 L1 9 z" fill="#3f5358"/></marker></defs>' + paths;
  }

  function render() {
    var inst = instanceByKey[activeKey];
    renderTabs();
    renderSidebar(inst);
    renderLane(inst);
    renderDrawer(inst);
    window.requestAnimationFrame(drawHandoffLines);
  }

  function selectTab(key) {
    if (!instanceByKey[key]) { return; }
    activeKey = key;
    var inst = instanceByKey[key];
    var idx = activeStepIndex(inst);
    selectedIdx = idx === -1 ? FLOW.length - 1 : idx;
    drawerOpen = true;
    render();
  }

  function selectStep(idx, open) {
    if (idx < 0 || idx >= FLOW.length) { return; }
    selectedIdx = idx;
    if (open) { drawerOpen = true; }
    var inst = instanceByKey[activeKey];
    renderLane(inst);
    renderDrawer(inst);
    window.requestAnimationFrame(drawHandoffLines);
  }

  tabsEl.addEventListener("click", function (event) {
    var tab = event.target.closest(".tab");
    if (!tab) { return; }
    selectTab(tab.getAttribute("data-tab"));
  });

  sidebarFootEl.addEventListener("click", function (event) {
    var btn = event.target.closest(".refresh-btn");
    if (!btn) { return; }
    var inst = instanceByKey[btn.getAttribute("data-refresh")];
    if (!inst) { return; }
    refreshInstance(inst);
    var idx = activeStepIndex(inst);
    selectedIdx = idx === -1 ? FLOW.length - 1 : idx;
    drawerOpen = true;
    render();
  });

  laneGridEl.addEventListener("click", function (event) {
    var node = event.target.closest(".node-btn");
    if (!node) { return; }
    var idx = Number(node.getAttribute("data-step-index"));
    if (drawerOpen && idx === selectedIdx) {
      drawerOpen = false;
      var inst = instanceByKey[activeKey];
      renderLane(inst);
      renderDrawer(inst);
      window.requestAnimationFrame(drawHandoffLines);
      return;
    }
    selectStep(idx, true);
  });

  drawerCloseEl.addEventListener("click", function () {
    drawerOpen = false;
    var inst = instanceByKey[activeKey];
    renderLane(inst);
    renderDrawer(inst);
    window.requestAnimationFrame(drawHandoffLines);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectStep(Math.min(FLOW.length - 1, selectedIdx + 1), true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectStep(Math.max(0, selectedIdx - 1), true);
    } else if (event.key === "Escape") {
      if (drawerOpen) {
        drawerOpen = false;
        var inst = instanceByKey[activeKey];
        renderLane(inst);
        renderDrawer(inst);
        window.requestAnimationFrame(drawHandoffLines);
      }
    }
  });

  window.addEventListener("resize", drawHandoffLines);
  if (window.ResizeObserver) {
    new ResizeObserver(function () { drawHandoffLines(); }).observe(chartEl);
  }

  render();
})();
