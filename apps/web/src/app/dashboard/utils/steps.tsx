export const steps: any = [
  {
    tour: "dashboard-tour",
    steps: [
      // Example steps
      {
        title: "Overview",
        content: (
          <>
            Get a comprehensive snapshot of your company’s sustainability
            performance. This section includes key sustainability metrics, an
            analysis of sustainability-related expenses, and an overall
            sustainability score. It serves as your main dashboard, showing at a
            glance where your company is performing well and where there is room
            for improvement — financially, environmentally, and socially.
          </>
        ),
        selector: "#overview-step",
        side: "right",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
      {
        title: "Activities",
        content: (
          <>
            Here you can register your company’s core economic activities. This
            information allows the platform to understand what your business
            does and how each activity influences your sustainability profile.
            By clearly identifying your operations (production, services,
            logistics, etc.), Cosmo can deliver a more accurate and
            sector-specific assessment.
          </>
        ),
        selector: "#activities-step",
        side: "right",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
      {
        title: "Sustainability",
        content: (
          <>
            Dive deeper into your sustainability performance with a detailed
            analysis based on your company’s economic activity and industry.
            This module benchmarks your results against industry standards and
            best practices, helping you identify concrete opportunities for
            improvement and strategic sustainability goals tailored to your
            sector.
          </>
        ),
        selector: "#sustainability-step",
        side: "right",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
      {
        title: "GHG Calculator",
        content: (
          <>
            Use the Greenhouse Gas (GHG) Calculator to estimate your company’s
            carbon footprint. This tool measures emissions based on your energy
            consumption, transportation, raw materials, and waste. The results
            help you understand your environmental impact and develop strategies
            for decarbonization and climate alignment.
          </>
        ),
        selector: "#ghg-step",
        side: "right",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
      {
        title: "Reports",
        content: (
          <>
            Generate and schedule customized reports that summarize your
            company’s financial and sustainability performance. Reports are
            designed to support internal decision-making, regulatory compliance,
            and investor communication. You can schedule them to be delivered
            automatically, ensuring consistent, reliable, and up-to-date
            information for your stakeholders.
          </>
        ),
        selector: "#reports-step",
        side: "right",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
        nextRoute: "/company-profile",
      },
      {
        title: "Basic Company Information",
        content: (
          <>
            Complete your company’s basic profile: name, location, size, sector,
            and contact details. This foundational information allows the
            platform to contextualize your data and provide more accurate
            benchmarking and sector-specific recommendations.
          </>
        ),
        selector: "#basic-company-info-step",
        side: "top",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
        prevRoute: "/dashboard",
      },
      {
        title: "Financial Information",
        content: (
          <>
            Provide both your traditional financial data and
            sustainability-related financial indicators (such as green
            investments, operational costs, and energy expenses). This enables
            Cosmo to integrate your economic performance with your
            sustainability performance, generating a holistic view of your
            company’s sustainable financial health.
          </>
        ),
        selector: "#financial",
        side: "top",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
      {
        title: "ESG Information",
        content: (
          <>
            Fill in the Environmental, Social, and Governance (ESG) indicators
            relevant to your organization. This includes metrics like waste
            management, employee well-being, diversity and inclusion, community
            impact, and corporate governance policies. These indicators are
            critical to assess your alignment with global ESG standards used by
            banks, investors, and regulators.
          </>
        ),
        selector: "#esg",
        side: "top",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
      {
        title: "Validate Profile",
        content: (
          <>
            Once you’ve completed all sections, you can review and validate your
            profile. This step helps you identify missing information, verify
            data accuracy, and ensure your company’s profile is complete. A
            validated profile allows the platform to produce reliable insights
            and high-quality sustainability reports.
          </>
        ),
        selector: "#validation",
        side: "top",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
      {
        title: "Taxonomy",
        content: (
          <>
            Cosmo analyzes your company’s alignment with sustainable finance
            taxonomies and international classification systems (such as the EU
            Taxonomy, IFC Performance Standards, or local frameworks). This
            feature is essential to demonstrate compliance and eligibility for
            sustainable financing, green bonds, and responsible investment
            strategies.
          </>
        ),
        selector: "#taxonomy",
        side: "top",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
        nextRoute: "/expenses",
      },
      {
        title: "Upload CSV",
        content: (
          <>
            If you already have your sustainability or financial data organized
            in spreadsheets, you can upload a sample CSV file to test the
            platform’s bulk upload functionality. This feature is ideal for
            quickly importing large data sets and ensuring your workflow remains
            efficient, fast, and scalable.
          </>
        ),
        selector: "#csv-expenses-step",
        side: "top",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
        prevRoute: "/company-profile",
      },
      {
        title: "Connect QuickBooks",
        content: (
          <>
            Connect your QuickBooks account — or other compatible accounting
            software — to automatically sync your financial data with Cosmo.
            This integration saves time, reduces human error, and ensures your
            sustainability and financial reports are always updated in real
            time.
          </>
        ),
        selector: "#quickbooks-expenses-step",
        side: "top",
        showControls: true,
        pointerPadding: -1,
        pointerRadius: 24,
      },
    ],
  },
];
