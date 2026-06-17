(function() {
  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var accent3 = style.getPropertyValue('--accent3').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();
  var rule = style.getPropertyValue('--rule').trim();
  var bg2 = style.getPropertyValue('--bg2').trim();

  // --- Chart: AI Capability Radar ---
  var chartCapability = echarts.init(document.getElementById('chart-capability'), null, { renderer: 'svg' });
  chartCapability.setOption({
    animation: false,
    tooltip: {
      trigger: 'item',
      appendToBody: true
    },
    legend: {
      data: ['AI 灵宠竞技场', '传统电子宠物', '普通休闲游戏'],
      bottom: 0,
      textStyle: { color: ink }
    },
    radar: {
      indicator: [
        { name: '个性化程度', max: 100 },
        { name: '竞技深度', max: 100 },
        { name: '情感联结', max: 100 },
        { name: '碎片化适配', max: 100 },
        { name: 'AI 智能度', max: 100 },
        { name: '社交裂变', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 4,
      axisName: {
        color: ink,
        fontSize: 13,
        fontWeight: 600
      },
      splitLine: {
        lineStyle: { color: rule }
      },
      splitArea: {
        show: true,
        areaStyle: {
          color: [bg2, 'white']
        }
      },
      axisLine: {
        lineStyle: { color: rule }
      }
    },
    series: [{
      type: 'radar',
      data: [
        {
          value: [95, 80, 90, 95, 95, 85],
          name: 'AI 灵宠竞技场',
          areaStyle: {
            color: accent + '33'
          },
          lineStyle: {
            color: accent,
            width: 3
          },
          itemStyle: {
            color: accent
          }
        },
        {
          value: [20, 10, 60, 70, 15, 30],
          name: '传统电子宠物',
          areaStyle: {
            color: muted + '22'
          },
          lineStyle: {
            color: muted,
            width: 2
          },
          itemStyle: {
            color: muted
          }
        },
        {
          value: [30, 40, 25, 80, 20, 50],
          name: '普通休闲游戏',
          areaStyle: {
            color: accent2 + '22'
          },
          lineStyle: {
            color: accent2,
            width: 2
          },
          itemStyle: {
            color: accent2
          }
        }
      ]
    }]
  });
  window.addEventListener('resize', function() { chartCapability.resize(); });

  // --- Chart: Value Perception Model ---
  var chartValue = echarts.init(document.getElementById('chart-value'), null, { renderer: 'svg' });
  chartValue.setOption({
    animation: false,
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      appendToBody: true
    },
    legend: {
      data: ['时间投入', '情感回报', '竞技成就感'],
      bottom: 0,
      textStyle: { color: ink }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['重度手游', '普通休闲', '传统宠物', 'AI灵宠竞技场'],
      axisLine: { lineStyle: { color: rule } },
      axisLabel: { color: ink, fontSize: 12 }
    },
    yAxis: {
      type: 'value',
      name: '评分 (0-100)',
      nameTextStyle: { color: muted },
      axisLine: { show: false },
      splitLine: { lineStyle: { color: rule, type: 'dashed' } },
      axisLabel: { color: muted }
    },
    series: [
      {
        name: '时间投入',
        type: 'bar',
        data: [85, 30, 20, 25],
        itemStyle: { color: accent + '88', borderRadius: [4, 4, 0, 0] },
        barWidth: '20%'
      },
      {
        name: '情感回报',
        type: 'bar',
        data: [40, 20, 55, 90],
        itemStyle: { color: accent2 + '88', borderRadius: [4, 4, 0, 0] },
        barWidth: '20%'
      },
      {
        name: '竞技成就感',
        type: 'bar',
        data: [90, 35, 5, 75],
        itemStyle: { color: accent3 + '88', borderRadius: [4, 4, 0, 0] },
        barWidth: '20%'
      }
    ]
  });
  window.addEventListener('resize', function() { chartValue.resize(); });
})();
