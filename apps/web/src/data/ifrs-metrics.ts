export interface IFRSMetric {
  disclosureTopic: string;
  metric: string;
}

export interface IFRSActivity {
  name: string;
  metrics: IFRSMetric[];
}

export interface IFRSIndustry {
  name: string;
  activities: IFRSActivity[];
}

export const ifrsMetrics: IFRSIndustry[] = [
  {
    name: "Consumer Goods",
    activities: [
      {
        name: "Apparel, Accessories & Footwear",
        metrics: [
          {
            disclosureTopic: "Management of Chemicals in Products",
            metric: "Discussion of processes to maintain compliance with restricted substances regulations"
          },
          {
            disclosureTopic: "Environmental Impacts in the Supply Chain",
            metric: "Percentage of Tier 1 supplier facilities and supplier facilities beyond Tier 1 in compliance with wastewater discharge permits"
          },
          {
            disclosureTopic: "Labour Conditions in the Supply Chain",
            metric: "Percentage of Tier 1 supplier facilities that have been audited to a labour code of conduct"
          }
        ]
      },
      {
        name: "Building Products & Furnishings",
        metrics: [
          {
            disclosureTopic: "Energy Management in Manufacturing",
            metric: "Total energy consumed, percentage grid electricity and percentage renewable"
          },
          {
            disclosureTopic: "Product Lifecycle Environmental Impacts",
            metric: "Description of efforts to manage product lifecycle impacts and meet demand for sustainable products"
          }
        ]
      }
    ]
  },
  {
    name: "Extractives & Minerals Processing",
    activities: [
      {
        name: "Coal Operations",
        metrics: [
          {
            disclosureTopic: "Greenhouse Gas Emissions",
            metric: "Gross global Scope 1 emissions, percentage covered under emissions-limiting regulations"
          },
          {
            disclosureTopic: "Water Management",
            metric: "Total water withdrawn and consumed; percentage in regions with High Water Stress"
          },
          {
            disclosureTopic: "Biodiversity Impacts",
            metric: "Description of environmental management policies and practices for active sites"
          }
        ]
      },
      {
        name: "Metals & Mining",
        metrics: [
          {
            disclosureTopic: "Greenhouse Gas Emissions",
            metric: "Gross global Scope 1 emissions, percentage covered under emissions-limiting regulations"
          },
          {
            disclosureTopic: "Air Quality",
            metric: "Air emissions of CO, NOx, SOx, particulate matter, mercury, lead, and VOCs"
          },
          {
            disclosureTopic: "Water Management",
            metric: "Total water withdrawn and consumed; percentage in regions with High Water Stress"
          }
        ]
      }
    ]
  }
];
