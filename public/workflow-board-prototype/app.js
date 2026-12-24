(function () {
  "use strict";

  const REFRESH_STEP_MINUTES = 45;
  const COST_PER_MINUTE = 1;
  const VIEW_MARGIN = 12;
  const POPOVER_GAP = 10;

  const FLOW = [
    {
      no: 1,
      name: "立项",
      bot: "萧何",
      notify: true,
      decider: "负责机器人",
      plannedDuration: 40,
      plannedCost: 40,
      deliverables: ["立项说明", "需求清单"]
    },
    {
      no: 2,
      name: "方案和验收标准",
      bot: "张良",
      notify: true,
      decider: "用户",
      plannedDuration: 60,
      plannedCost: 60,
      deliverables: ["方案说明", "验收标准"]
    },
    {
      no: 3,
      name: "开发",
      bot: "韩信",
      notify: false,
      decider: "负责机器人",
      plannedDuration: 90,
      plannedCost: 90,
      deliverables: ["开发记录", "自测清单"]
    },
    {
      no: 4,
      name: "验收",
      bot: "张良",
      notify: true,
      decider: "用户",
      plannedDuration: 45,
      plannedCost: 45,
      deliverables: ["验收记录", "问题清单"]
    },
    {
      no: 5,
      name: "上线",
      bot: "韩信",
      notify: false,
      decider: "负责机器人",
      plannedDuration: 60,
      plannedCost: 60,
      deliverables: ["上线记录", "发布清单"]
    },
    {
      no: 6,
      name: "上线核对",
      bot: "张良",
      notify: true,
      decider: "负责机器人",
      plannedDuration: 30,
      plannedCost: 30,
      deliverables: ["核对记录"]
    },
    {
      no: 7,
      name: "关闭",
      bot: "萧何",
      notify: false,
      decider: "负责机器人",
      plannedDuration: 20,
      plannedCost: 20,
      deliverables: ["关闭记录"]
    }
  ];

  const STATE_CLASS = {
    completed: "is-completed",
    in_progress: "is-progress",
    waiting: "is-waiting",
    pending: "is-pending"
  };

  const STATUS_LINE = {
    in_progress: "进行中",
    waiting: "等用户确认"
  };

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function parseTime(text) {
    const parts = text.split(" ");
    const dateParts = parts[0].split("-").map(Number);
    const timeParts = parts[1].split(":").map(Number);
    return Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1]);
  }

  function formatTime(ms) {
    const d = new Date(ms);
    return (
      d.getUTCFullYear() +
      "-" +
      pad2(d.getUTCMonth() + 1) +
      "-" +
      pad2(d.getUTCDate()) +
      " " +
      pad2(d.getUTCHours()) +
      ":" +
      pad2(d.getUTCMinutes())
    );
  }

  function minutesBetween(startMs, endMs) {
    return Math.round((endMs - startMs) / 60000);
  }

  function costText(minutes) {
    const cost = minutes * COST_PER_MINUTE;
    const value = Number.isInteger(cost) ? String(cost) : cost.toFixed(1);
    return value + " 元";
  }

  function makeStep(status, opts) {
    const options = opts || {};
    return {
      status: status,
      start: options.start ? parseTime(options.start) : null,
      finish: options.finish ? parseTime(options.finish) : null,
      waitingSince: options.waitingSince ? parseTime(options.waitingSince) : null
    };
  }

  function createInstances() {
    const aNow = parseTime("2026-12-24 11:30");
    const bNow = parseTime("2026-12-24 11:45");
    const cNow = parseTime("2026-12-24 09:55");

    return [
      {
        key: "A",
        tab: "实例A",
        number: "XQ-2026-101",
        name: "整理书房收纳架",
        type: "开发",
        owner: "韩信",
        backup: "张良",
        budget: "300 元",
        startTime: "2026-12-24 09:00",
        dueTime: "2026-12-26 18:00",
        currentTime: aNow,
        lastRefresh: aNow,
        finished: false,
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
        key: "B",
        tab: "实例B",
        number: "XQ-2026-102",
        name: "给阳台换窗帘",
        type: "开发",
        owner: "张良",
        backup: "萧何",
        budget: "500 元",
        startTime: "2026-12-24 08:00",
        dueTime: "2026-12-27 18:00",
        currentTime: bNow,
        lastRefresh: bNow,
        finished: false,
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
        key: "C",
        tab: "实例C",
        number: "XQ-2026-103",
        name: "周末家庭聚餐筹备",
        type: "开发",
        owner: "萧何",
        backup: "韩信",
        budget: "200 元",
        startTime: "2026-12-24 09:00",
        dueTime: "2026-12-25 18:00",
        currentTime: cNow,
        lastRefresh: cNow,
        finished: false,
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
    for (let i = 0; i < inst.steps.length; i += 1) {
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
    const idx = activeStepIndex(inst);
    const step = inst.steps[idx];
    const def = FLOW[idx];
    if (step.status === "waiting") {
      return "等待用户确认（第" + (idx + 1) + "步 " + def.name + "）";
    }
    return "进行中（第" + (idx + 1) + "步 " + def.name + "）";
  }

  function advanceAfter(inst, idx, now) {
    const nextIdx = idx + 1;
    if (nextIdx >= FLOW.length) {
      inst.finished = true;
      return;
    }
    const nextDef = FLOW[nextIdx];
    const nextStep = inst.steps[nextIdx];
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

    const nextTime = inst.currentTime + REFRESH_STEP_MINUTES * 60000;
    const idx = activeStepIndex(inst);

    if (idx === -1) {
      inst.finished = true;
      return false;
    }

    const step = inst.steps[idx];
    const def = FLOW[idx];

    inst.currentTime = nextTime;
    inst.lastRefresh = nextTime;

    if (step.status === "waiting") {
      step.status = "completed";
      step.finish = nextTime;
      step.waitingSince = null;
      advanceAfter(inst, idx, nextTime);
    } else if (step.status === "in_progress") {
      const elapsed = minutesBetween(step.start, nextTime);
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
    const def = FLOW[idx];
    const step = inst.steps[idx];
    const fields = [];

    if (step.status === "completed") {
      const actualMinutes = minutesBetween(step.start, step.finish);
      fields.push({ label: "节点预计用时", value: def.plannedDuration + " 分钟" });
      fields.push({ label: "节点实际用时", value: actualMinutes + " 分钟" });
      fields.push({ label: "节点开始时间", value: formatTime(step.start) });
      fields.push({ label: "节点完成时间", value: formatTime(step.finish) });
      fields.push({ label: "过程文档/交付物列表", list: def.deliverables });
      fields.push({ label: "节点预计费用", value: def.plannedCost + " 元" });
      fields.push({ label: "节点实际费用", value: costText(actualMinutes) });
      fields.push({ label: "对应机器人", value: def.bot });
      fields.push({ label: "是否通知负责机器人", value: def.notify ? "是" : "否" });
      fields.push({ label: "出现待确认问题时由谁定", value: def.decider });
    } else if (step.status === "in_progress" || step.status === "waiting") {
      const elapsed = minutesBetween(step.start, inst.currentTime);
      fields.push({ label: "节点预计用时", value: def.plannedDuration + " 分钟" });
      fields.push({ label: "节点已用时间", value: elapsed + " 分钟" });
      fields.push({ label: "节点开始时间", value: formatTime(step.start) });
      fields.push({ label: "节点预计费用", value: def.plannedCost + " 元" });
      fields.push({ label: "当前费用", value: costText(elapsed) });
      fields.push({ label: "对应机器人", value: def.bot });
      if (step.status === "waiting") {
        const waited = minutesBetween(step.waitingSince, inst.currentTime);
        fields.push({ label: "已等待用户确认时长", value: waited + " 分钟" });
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

  function popoverMarkup(inst, idx) {
    const def = FLOW[idx];
    const fields = buildFields(inst, idx);
    const rows = fields
      .map(function (field) {
        let valueHtml;
        if (field.list) {
          valueHtml =
            '<ul class="deliverable-list">' +
            field.list.map(function (item) {
              return "<li>" + escapeHtml(item) + "</li>";
            }).join("") +
            "</ul>";
        } else {
          valueHtml = escapeHtml(field.value);
        }
        return (
          '<div class="popover-row">' +
          "<dt>" + escapeHtml(field.label) + "</dt>" +
          "<dd>" + valueHtml + "</dd>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<div class="popover-title">第' + def.no + "步 " + escapeHtml(def.name) + "</div>" +
      '<dl class="popover-fields">' + rows + "</dl>"
    );
  }

  function stationMarkup(inst, idx) {
    const def = FLOW[idx];
    const step = inst.steps[idx];
    const statusLine = STATUS_LINE[step.status];
    return (
      '<button type="button" class="station ' + STATE_CLASS[step.status] + '"' +
      ' data-step-index="' + idx + '"' +
      ' aria-expanded="false"' +
      ' aria-controls="node-popover"' +
      ' aria-label="第' + def.no + "步 " + escapeHtml(def.name) + "，点击查看详情\">" +
      '<span class="station-square">' + def.no + "</span>" +
      '<span class="station-name">' + escapeHtml(def.name) + "</span>" +
      '<span class="station-bot">' + escapeHtml(def.bot) + "</span>" +
      (statusLine ? '<span class="station-status">' + escapeHtml(statusLine) + "</span>" : "") +
      "</button>"
    );
  }

  function panelMarkup(inst, isActive) {
    const stations = FLOW.map(function (_def, idx) {
      return stationMarkup(inst, idx);
    }).join("");

    const infoItems = [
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

    const infoHtml = infoItems
      .map(function (item) {
        return (
          '<div class="info-item' + (item.isStatus ? " status-item" : "") + '">' +
          "<dt>" + escapeHtml(item.label) + "</dt>" +
          "<dd>" + escapeHtml(item.value) + "</dd>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<section class="panel" id="panel-' + inst.key + '" role="tabpanel"' +
      ' aria-labelledby="tab-' + inst.key + '" data-instance="' + inst.key + '"' +
      (isActive ? "" : " hidden") + ">" +
      '<div class="info-card">' +
      '<div class="info-head">' +
      '<h2 class="info-title"><span class="instance-tag">' + escapeHtml(inst.tab) + "</span> · " + escapeHtml(inst.name) + "</h2>" +
      '<div class="refresh-box">' +
      '<span class="last-refresh">上次刷新时间：' + escapeHtml(formatTime(inst.lastRefresh)) + "</span>" +
      '<button type="button" class="refresh-btn" data-refresh="' + inst.key + '">刷新</button>' +
      "</div>" +
      "</div>" +
      '<dl class="info-grid">' + infoHtml + "</dl>" +
      '<p class="end-notice"' + (inst.finished ? "" : " hidden") + ">示例数据已走到最后</p>" +
      "</div>" +
      '<div class="track-card">' +
      '<div class="track-head">' +
      '<span class="track-title">流程进度</span>' +
      '<div class="legend" aria-label="节点状态图例">' +
      '<span class="legend-item"><span class="legend-swatch is-completed"></span>已完成</span>' +
      '<span class="legend-item"><span class="legend-swatch is-progress"></span>进行中</span>' +
      '<span class="legend-item"><span class="legend-swatch is-waiting"></span>等用户确认</span>' +
      '<span class="legend-item"><span class="legend-swatch is-pending"></span>未开始</span>' +
      "</div>" +
      "</div>" +
      '<div class="track">' +
      '<div class="track-line" aria-hidden="true"></div>' +
      stations +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  const instances = createInstances();
  const instanceByKey = {};
  instances.forEach(function (inst) {
    instanceByKey[inst.key] = inst;
  });

  const tabsEl = document.getElementById("tabs");
  const panelsEl = document.getElementById("panels");
  const popoverEl = document.getElementById("node-popover");

  let activeKey = "A";
  let activePopover = null;

  function tabsMarkup() {
    return instances
      .map(function (inst) {
        const selected = inst.key === activeKey;
        return (
          '<button type="button" class="tab" role="tab" id="tab-' + inst.key + '"' +
          ' data-tab="' + inst.key + '"' +
          ' aria-controls="panel-' + inst.key + '"' +
          ' aria-selected="' + (selected ? "true" : "false") + '"' +
          ' tabindex="' + (selected ? "0" : "-1") + '">' +
          escapeHtml(inst.tab) +
          "</button>"
        );
      })
      .join("");
  }

  function renderAll() {
    tabsEl.innerHTML = tabsMarkup();
    panelsEl.innerHTML = instances
      .map(function (inst) {
        return panelMarkup(inst, inst.key === activeKey);
      })
      .join("");
  }

  function replacePanel(inst) {
    const oldPanel = document.getElementById("panel-" + inst.key);
    if (!oldPanel) {
      return;
    }
    const holder = document.createElement("div");
    holder.innerHTML = panelMarkup(inst, inst.key === activeKey);
    const newPanel = holder.firstElementChild;
    oldPanel.replaceWith(newPanel);
  }

  function closePopover() {
    if (!activePopover) {
      return;
    }
    if (activePopover.station && activePopover.station.isConnected) {
      activePopover.station.setAttribute("aria-expanded", "false");
    }
    popoverEl.hidden = true;
    activePopover = null;
  }

  function positionPopover(anchor, popover) {
    const rect = anchor.getBoundingClientRect();
    const pw = popover.offsetWidth;
    const ph = popover.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = rect.left + rect.width / 2 - pw / 2;
    left = Math.max(VIEW_MARGIN, Math.min(left, vw - pw - VIEW_MARGIN));

    let top;
    const below = rect.bottom + POPOVER_GAP;
    const above = rect.top - POPOVER_GAP - ph;

    if (below + ph <= vh - VIEW_MARGIN) {
      top = below;
    } else if (above >= VIEW_MARGIN) {
      top = above;
    } else {
      const rightLeft = rect.right + POPOVER_GAP;
      const leftLeft = rect.left - POPOVER_GAP - pw;
      if (rightLeft + pw <= vw - VIEW_MARGIN) {
        left = rightLeft;
        top = Math.max(VIEW_MARGIN, Math.min(rect.top, vh - ph - VIEW_MARGIN));
      } else if (leftLeft >= VIEW_MARGIN) {
        left = leftLeft;
        top = Math.max(VIEW_MARGIN, Math.min(rect.top, vh - ph - VIEW_MARGIN));
      } else {
        top = Math.max(VIEW_MARGIN, Math.min(below, vh - ph - VIEW_MARGIN));
      }
    }

    popover.style.left = left + "px";
    popover.style.top = top + "px";
  }

  function openPopover(instKey, stepIndex, stationEl) {
    const inst = instanceByKey[instKey];
    if (!inst) {
      return;
    }

    if (
      activePopover &&
      activePopover.instKey === instKey &&
      activePopover.stepIndex === stepIndex
    ) {
      closePopover();
      return;
    }

    if (activePopover) {
      closePopover();
    }

    popoverEl.innerHTML = popoverMarkup(inst, stepIndex);
    popoverEl.style.visibility = "hidden";
    popoverEl.hidden = false;
    positionPopover(stationEl, popoverEl);
    popoverEl.style.visibility = "visible";

    stationEl.setAttribute("aria-expanded", "true");
    activePopover = {
      instKey: instKey,
      stepIndex: stepIndex,
      station: stationEl
    };
  }

  function switchTab(key) {
    if (!instanceByKey[key]) {
      return;
    }
    closePopover();
    activeKey = key;

    Array.prototype.forEach.call(tabsEl.querySelectorAll(".tab"), function (tab) {
      const selected = tab.getAttribute("data-tab") === key;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    });

    Array.prototype.forEach.call(panelsEl.querySelectorAll(".panel"), function (panel) {
      panel.hidden = panel.getAttribute("data-instance") !== key;
    });
  }

  tabsEl.addEventListener("click", function (event) {
    const tab = event.target.closest(".tab");
    if (!tab) {
      return;
    }
    switchTab(tab.getAttribute("data-tab"));
  });

  panelsEl.addEventListener("click", function (event) {
    const refreshBtn = event.target.closest(".refresh-btn");
    if (refreshBtn) {
      const key = refreshBtn.getAttribute("data-refresh");
      const inst = instanceByKey[key];
      if (!inst) {
        return;
      }
      closePopover();
      refreshInstance(inst);
      replacePanel(inst);
      return;
    }

    const station = event.target.closest(".station");
    if (!station) {
      return;
    }
    const panel = station.closest(".panel");
    if (!panel) {
      return;
    }
    const instKey = panel.getAttribute("data-instance");
    const stepIndex = Number(station.getAttribute("data-step-index"));
    openPopover(instKey, stepIndex, station);
  });

  document.addEventListener("click", function (event) {
    if (!activePopover) {
      return;
    }
    if (event.target.closest("#node-popover")) {
      return;
    }
    if (event.target.closest(".station")) {
      return;
    }
    closePopover();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closePopover();
    }
  });

  window.addEventListener("resize", function () {
    if (activePopover && activePopover.station && activePopover.station.isConnected) {
      positionPopover(activePopover.station, popoverEl);
    }
  });

  window.addEventListener(
    "scroll",
    function () {
      closePopover();
    },
    true
  );

  renderAll();
})();
