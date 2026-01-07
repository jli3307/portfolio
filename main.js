// =============================
// 1. dot graphic 1）
// =============================
const TOTAL_INCIDENTS = 1987;
const FATAL_INCIDENTS = 134;
const NON_FATAL_INCIDENTS = 766;

// para for dot graphic
const svgDots = d3.select("#dot-matrix");
const dotWidth = 600;
const dotHeight = 400;
svgDots.attr("viewBox", `0 0 ${dotWidth} ${dotHeight}`);

const cols = 50;
const r = 4;
const padding = 2;
const cellSize = r * 2 + padding;


function shuffle(array) {
  for (let i = array.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}


const positions = shuffle(d3.range(TOTAL_INCIDENTS));   
const fatalSet = new Set(positions.slice(0, FATAL_INCIDENTS));
const nonFatalSet = new Set(
  positions.slice(FATAL_INCIDENTS, FATAL_INCIDENTS + NON_FATAL_INCIDENTS)
);


const incidents = d3.range(TOTAL_INCIDENTS).map(i => {
  const col = i % cols;
  const row = Math.floor(i / cols);
  const x = col * cellSize + r;
  const y = row * cellSize + r;

  let type = "other";
  if (fatalSet.has(i)) type = "fatal";
  else if (nonFatalSet.has(i)) type = "nonfatal";

  return { id: i, type, x, y };
});


svgDots
  .selectAll("circle")
  .data(incidents)
  .join("circle")
  .attr("class", "dot")
  .attr("cx", d => d.x)
  .attr("cy", d => d.y)
  .attr("r", r)
  .attr("fill", "#b0b0b0")
  .attr("opacity", 1);

// =============================
// 2.  bar chart
// =============================

// country 
const countryData = [
  { name: "United States", value: 1036, color: "#ff8a80" },
  { name: "United Kingdom", value: 70, color: "#a1887f" },
  { name: "Japan", value: 60, color: "#90caf9" },
  { name: "Indonesia", value: 55, color: "#42a5f5" },
  { name: "France", value: 50, color: "#ffb74d" },
  { name: "Australia", value: 48, color: "#ff9800" },
  { name: "Brazil", value: 45, color: "#80cbc4" },
  { name: "Germany", value: 42, color: "#4db6ac" },
  { name: "Canada", value: 40, color: "#ffd54f" },
  { name: "China", value: 38, color: "#ce93d8" }
];

// company 
const carrierData = [
  { name: "Delta", value: 86, color: "#ff8a80" },
  { name: "American", value: 80, color: "#8d6e63" },
  { name: "United", value: 52, color: "#a1887f" },
  { name: "Southwest", value: 41, color: "#42a5f5" },
  { name: "Continental", value: 37, color: "#ffb74d" },
  { name: "US Airways", value: 30, color: "#ef5350" },
  { name: "Northwest", value: 26, color: "#80cbc4" },
  { name: "FedEx", value: 22, color: "#66bb6a" },
  { name: "America West", value: 18, color: "#ffd54f" },
  { name: "Alaska", value: 16, color: "#ba68c8" }
];

// manu
const manufacturerData = [
  { name: "Bombardier", value: 120, color: "#ffb74d" },
  { name: "Boeing", value: 1200, color: "#4db6ac" },
  { name: "McDonnell Douglas", value: 300, color: "#66bb6a" },
  { name: "Embraer", value: 150, color: "#ffd54f" },
  { name: "Airbus", value: 250, color: "#ba68c8" }
];

// fly
const phaseData = [
  { name: "Cruise", value: 140, color: "#42a5f5" },
  { name: "Landing", value: 175, color: "#fb8c00" },
  { name: "Standing", value: 105, color: "#ef5350" },
  { name: "Approach", value: 98, color: "#26a69a" },
  { name: "Takeoff", value: 185, color: "#43a047" },
  { name: "Climb", value: 95, color: "#fdd835" },
  { name: "Taxi", value: 185, color: "#ab47bc" },
  { name: "Other", value: 10, color: "#b0bec5" },
  { name: "Maneuvering", value: 8, color: "#90a4ae" },
  { name: "Unknown", value: 6, color: "#cfd8dc" },
  { name: "Descent", value: 105, color: "#3949ab" },
  { name: "Go-around", value: 12, color: "#ffa726" }
];

// =============================
// 3. basic structure for bar chart 
// =============================
const svgBar = d3.select("#bar-chart");
const barWidth = 600;
const barHeight = 400;
svgBar.attr("viewBox", `0 0 ${barWidth} ${barHeight}`)
      .attr("opacity", 0);    

const margin = { top: 20, right: 20, bottom: 90, left: 80 };
const innerWidth = barWidth - margin.left - margin.right;
const innerHeight = barHeight - margin.top - margin.bottom;

const barG = svgBar.append("g")
  .attr("transform", `translate(${margin.left},${margin.top})`);

const xScale = d3.scaleBand()
  .range([0, innerWidth])
  .padding(0.1);

const yScale = d3.scaleLinear()
  .range([innerHeight, 0]);

const xAxisG = barG.append("g")
  .attr("transform", `translate(0,${innerHeight})`);

const yAxisG = barG.append("g");

function renderBars(data) {
  if (data == null) return;

  xScale.domain(data.map(d => d.name));
  yScale.domain([0, d3.max(data, d => d.value)]);

  const bars = barG.selectAll(".bar")
    .data(data, d => d.name);

  bars.join(
    enter => enter.append("rect")
      .attr("class", "bar")
      .attr("x", d => xScale(d.name))
      .attr("width", xScale.bandwidth())
      .attr("y", innerHeight)
      .attr("height", 0)
      .attr("fill", d => d.color)
      .call(enter => enter.transition().duration(600)
        .attr("y", d => yScale(d.value))
        .attr("height", d => innerHeight - yScale(d.value))),
    update => update
      .transition().duration(600)
      .attr("x", d => xScale(d.name))
      .attr("width", xScale.bandwidth())
      .attr("y", d => yScale(d.value))
      .attr("height", d => innerHeight - yScale(d.value))
      .attr("fill", d => d.color),
    exit => exit.transition().duration(400)
      .attr("y", innerHeight)
      .attr("height", 0)
      .remove()
  );

  xAxisG
    .transition().duration(600)
    .call(d3.axisBottom(xScale))
    .selectAll("text")
    .attr("text-anchor", "end")
    .attr("transform", "rotate(-35)")
    .attr("dx", "-0.5em")
    .attr("dy", "0.2em");

  yAxisG
    .transition().duration(600)
    .call(d3.axisLeft(yScale));
}

function updateBar(stepIndex) {
  svgBar.transition().duration(400).attr("opacity", 1);

  if (stepIndex === 4) {
    renderBars(countryData);
  } else if (stepIndex === 5) {
    renderBars(carrierData);
  } else if (stepIndex === 6) {
    renderBars(manufacturerData);
  } else if (stepIndex === 7) {
    renderBars(phaseData);
  }
}


function updateVis(stepIndex) {
 
  if (stepIndex === 0) {
    svgDots
      .transition().duration(400)
      .attr("opacity", 1);

    svgDots.selectAll(".dot")
      .transition().duration(400)
      .attr("opacity", 1)
      .attr("fill", "#b0b0b0");
  }

  if (stepIndex === 1) {
    svgDots
      .transition().duration(400)
      .attr("opacity", 1);

    svgDots.selectAll(".dot")
      .transition().duration(500)
      .attr("opacity", 1)
      .attr("fill", d => (d.type === "fatal" ? "#e53935" : "#b0b0b0"));
  }

  if (stepIndex === 2) {
    svgDots
      .transition().duration(400)
      .attr("opacity", 1);

    svgDots.selectAll(".dot")
      .transition().duration(500)
      .attr("opacity", 1)
      .attr("fill", d =>
        d.type === "fatal" ? "#e53935" :
        d.type === "nonfatal" ? "#fb8c00" :
        "#b0b0b0"
      );
  }

  if (stepIndex === 3) {
    svgDots
      .transition().duration(600)
      .attr("opacity", 0);
  }


  if (stepIndex >= 4 && stepIndex <= 7) {
    svgDots.transition().duration(400).attr("opacity", 0);
    updateBar(stepIndex);
  }

  if (stepIndex < 4) {
    svgBar.transition().duration(400).attr("opacity", 0);
  }
}


const steps = d3.selectAll(".step").nodes();

const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const stepEl = entry.target;
      const stepIndex = +stepEl.dataset.step;

      steps.forEach(s => s.classList.remove("active"));
      stepEl.classList.add("active");

      updateVis(stepIndex);
    });
  },
  {
    threshold: 0.5
  }
);

steps.forEach(step => observer.observe(step));


steps[0].classList.add("active");
updateVis(0);