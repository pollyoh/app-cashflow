
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal, sankeyJustify } from 'd3-sankey';

interface SankeyChartProps {
  data: {
    nodes: { name: string; group: string }[];
    links: { source: number; target: number; value: number }[];
  };
  width: number;
  height: number;
}

const SankeyChart: React.FC<SankeyChartProps> = ({ data, width, height }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 30, right: 130, bottom: 30, left: 100 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Define vertical order priority for groups to prevent crossing
    const groupPriority: Record<string, number> = {
      'income_source': 1,
      'total_income': 2,
      'branch_savings': 3,
      'detail_savings': 4,
      'branch_investment': 5,
      'detail_investment': 6,
      'branch_expenditure': 7,
      'detail_expenditure': 8
    };

    const generator = sankey<any, any>()
      .nodeWidth(12)
      .nodePadding(30)
      .extent([[0, 0], [chartWidth, chartHeight]])
      .nodeAlign(sankeyJustify)
      .nodeSort((a, b) => {
        // First sort by fixed group priority
        const pA = groupPriority[a.group] || 99;
        const pB = groupPriority[b.group] || 99;
        if (pA !== pB) return pA - pB;
        // Then sort by value within the same group for a neat look
        return b.value - a.value;
      });

    const { nodes, links } = generator({
      nodes: data.nodes.map(d => ({ ...d })),
      links: data.links.map(d => ({ ...d }))
    });

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Advanced color scheme
    const color = d3.scaleOrdinal<string>()
      .domain(['branch_savings', 'branch_investment', 'branch_expenditure', 'income_source'])
      .range(['#3b82f6', '#6366f1', '#f43f5e', '#10b981']);

    const getNodeColor = (d: any) => {
      if (d.group.startsWith('detail_')) {
        const type = d.group.split('_')[1];
        return color(`branch_${type}`);
      }
      return color(d.group) || '#cbd5e1';
    };

    // Links
    g.append('g')
      .attr('fill', 'none')
      .attr('stroke-opacity', 0.25)
      .selectAll('path')
      .data(links)
      .enter()
      .append('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', (d: any) => getNodeColor(d.source))
      .attr('stroke-width', (d: any) => Math.max(1.5, d.width))
      .on('mouseover', function() { d3.select(this).attr('stroke-opacity', 0.6); })
      .on('mouseout', function() { d3.select(this).attr('stroke-opacity', 0.25); })
      .append('title')
      .text((d: any) => `${d.source.name} → ${d.target.name}\n${d.value.toLocaleString()}원`);

    // Nodes
    const node = g.append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g');

    node.append('rect')
      .attr('x', (d: any) => d.x0)
      .attr('y', (d: any) => d.y0)
      .attr('height', (d: any) => Math.max(4, d.y1 - d.y0))
      .attr('width', (d: any) => d.x1 - d.x0)
      .attr('fill', (d: any) => getNodeColor(d))
      .attr('rx', 3)
      .attr('stroke', '#fff')
      .attr('stroke-width', 1)
      .append('title')
      .text((d: any) => `${d.name}\n${d.value.toLocaleString()}원`);

    // Labels
    node.append('text')
      .attr('x', (d: any) => {
        return d.x1 > chartWidth - 10 ? d.x0 - 10 : d.x1 + 10;
      })
      .attr('y', (d: any) => (d.y1 + d.y0) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', (d: any) => {
        return d.x1 > chartWidth - 10 ? 'end' : 'start';
      })
      .attr('font-size', '12px')
      .attr('font-weight', '800')
      .attr('fill', '#1e293b')
      .text((d: any) => d.name)
      .append('tspan')
      .attr('fill', '#94a3b8')
      .attr('font-weight', '500')
      .attr('font-size', '10px')
      .attr('dx', '5px')
      .text((d: any) => d.value > 10000 ? `${(d.value / 10000).toFixed(0)}만` : '');

  }, [data, width, height]);

  return <svg ref={svgRef} width={width} height={height} className="max-w-full h-auto mx-auto overflow-visible" />;
};

export default SankeyChart;
