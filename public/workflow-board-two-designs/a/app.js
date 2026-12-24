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

  var tabsEl = document.getElementById("tabs");
  var infoStripEl = document.getElementById("info-strip");
  var trackEl = document.getElementById("track");
  var railProgressEl = document.getElementById("rail-progress");
  var endNoticeEl = document.getElementById("end-notice");
  var detailTitleEl = document.getElementById("detail-title");
  var selectedBadgeEl = document.getElementById("selected-badge");
  var detailGridEl = document.getElementById("detail-grid");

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

  function renderInfo(inst) {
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
    var fieldsHtml = items.map(function (item) {
      return (
        '<div class="info-item' + (item.isStatus ? " is-status" : "") + '">' +
        "<dt>" + escapeHtml(item.label) + "</dt>" +
        "<dd>" + escapeHtml(item.value) + "</dd>" +
        "</div>"
      );
    }).join("");

    infoStripEl.innerHTML =
      '<div class="info-fields">' + fieldsHtml + "</div>" +
      '<div class="refresh-box">' +
      '<span class="last-refresh">上次刷新时间：' + escapeHtml(formatTime(inst.lastRefresh)) + "</span>" +
      '<button type="button" class="refresh-btn" data-refresh="' + inst.key + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6"/></svg>' +
      "<span>刷新</span></button></div>";
  }

  function renderTrack(inst) {
    trackEl.innerHTML = FLOW.map(function (def, idx) {
      var step = inst.steps[idx];
      var selected = idx === selectedIdx;
      return (
        '<button type="button" class="station st-' + step.status + (selected ? " is-selected" : "") + '"' +
        ' role="listitem" data-step-index="' + idx + '"' +
        ' aria-pressed="' + (selected ? "true" : "false") + '"' +
        ' aria-label="第' + def.no + "步 " + escapeHtml(def.name) + "，" + STATUS_TEXT[step.status] + '">' +
        '<span class="station-marker"><span class="selected-tag">当前选中</span></span>' +
        '<span class="station-circle">' + ICONS[step.status] + "</span>" +
        '<span class="station-info">' +
        '<span class="station-no">第 ' + def.no + " 步</span>" +
        '<span class="station-name">' + escapeHtml(def.name) + "</span>" +
        '<span class="station-bot">(' + escapeHtml(def.bot) + ")</span>" +
        '<span class="status-chip">' + ICONS[step.status] + STATUS_TEXT[step.status] + "</span>" +
        "</span></button>"
      );
    }).join("");

    var activeIdx = activeStepIndex(inst);
    var fillIdx = activeIdx === -1 ? FLOW.length - 1 : activeIdx;
    railProgressEl.style.width = (fillIdx / FLOW.length * 100) + "%";
    endNoticeEl.hidden = !inst.finished;
  }

  function renderDetail(inst) {
    var def = FLOW[selectedIdx];
    var step = inst.steps[selectedIdx];
    var activeIdx = activeStepIndex(inst);
    var currentIdx = activeIdx === -1 ? FLOW.length - 1 : activeIdx;

    detailTitleEl.textContent = "第" + def.no + "步 " + def.name;
    selectedBadgeEl.textContent = selectedIdx === currentIdx ? "当前选中" : "手动查看";
    selectedBadgeEl.className = "selected-badge" + (selectedIdx === currentIdx ? "" : " is-manual");

    var fields = buildFields(inst, selectedIdx);
    detailGridEl.innerHTML = fields.map(function (field) {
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
        '<div class="detail-field">' +
        "<dt>" + escapeHtml(field.label) + "</dt>" +
        '<dd class="' + (field.accent ? "is-accent" : "") + '">' + valueHtml + "</dd>" +
        "</div>"
      );
    }).join("");
  }

  function render() {
    var inst = instanceByKey[activeKey];
    renderTabs();
    renderInfo(inst);
    renderTrack(inst);
    renderDetail(inst);
  }

  function selectTab(key) {
    if (!instanceByKey[key]) {
      return;
    }
    activeKey = key;
    var inst = instanceByKey[key];
    var idx = activeStepIndex(inst);
    selectedIdx = idx === -1 ? FLOW.length - 1 : idx;
    render();
  }

  function selectStep(idx) {
    if (idx < 0 || idx >= FLOW.length) {
      return;
    }
    selectedIdx = idx;
    var inst = instanceByKey[activeKey];
    renderTrack(inst);
    renderDetail(inst);
  }

  function resetToCurrent() {
    var inst = instanceByKey[activeKey];
    var idx = activeStepIndex(inst);
    selectStep(idx === -1 ? FLOW.length - 1 : idx);
  }

  tabsEl.addEventListener("click", function (event) {
    var tab = event.target.closest(".tab");
    if (!tab) { return; }
    selectTab(tab.getAttribute("data-tab"));
  });

  infoStripEl.addEventListener("click", function (event) {
    var btn = event.target.closest(".refresh-btn");
    if (!btn) { return; }
    var inst = instanceByKey[btn.getAttribute("data-refresh")];
    if (!inst) { return; }
    refreshInstance(inst);
    var idx = activeStepIndex(inst);
    selectedIdx = idx === -1 ? FLOW.length - 1 : idx;
    render();
  });

  trackEl.addEventListener("click", function (event) {
    var station = event.target.closest(".station");
    if (!station) { return; }
    selectStep(Number(station.getAttribute("data-step-index")));
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectStep(Math.min(FLOW.length - 1, selectedIdx + 1));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectStep(Math.max(0, selectedIdx - 1));
    } else if (event.key === "Escape") {
      resetToCurrent();
    }
  });

  render();
})();
