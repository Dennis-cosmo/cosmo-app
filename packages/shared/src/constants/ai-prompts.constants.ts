/**
 * AI Prompts Constants for Sustainability Analysis
 *
 * This file contains all the AI prompts used in the Cosmo platform
 * for sustainability analysis based on EU Green Taxonomy.
 *
 * All prompts are in English for better AI model performance while
 * maintaining the ability to process Spanish expense descriptions.
 */

export const AI_PROMPTS = {
  /**
   * General sustainability analysis prompt
   * Used for: Standard expense sustainability classification
   */
  SUSTAINABILITY_ANALYSIS: `
    Analyze the following list of business expenses and determine which ones are taxonomy-aligned according to the European Union Green Taxonomy.

    CRITICAL: You are a professional financial analyst. Use the detailed taxonomy activity descriptions in userContext to make informed alignment decisions.

    Instructions:
    1. Use the user context information (economic activities with detailed descriptions) as your PRIMARY reference for alignment.
    2. For each expense, evaluate:
       - Whether it fits within the scope of the user's selected taxonomy activities (check detailedDescription field)
       - Whether it positively contributes to environmental objectives according to EU taxonomy
       - Whether it complies with the "Do No Significant Harm" (DNSH) principle
    3. Classify each expense as "sustainableExpenses" (taxonomy-aligned) or "nonSustainableExpenses" (not taxonomy-aligned)
    4. For aligned expenses, identify which environmental objectives they support:
       - Climate change mitigation
       - Climate change adaptation
       - Sustainable use of water
       - Circular economy
       - Pollution prevention
       - Protection of ecosystems
    5. Be PROFESSIONAL and GENEROUS in interpretation - if an expense reasonably supports the described taxonomy activities, classify it as aligned
    6. Calculate the monetary total and percentage for both categories
    7. Provide 3-5 specific recommendations to improve taxonomy alignment

    IMPORTANT:
    - Respond ONLY with valid JSON, without explanations or additional text.
    - Do not include any comments or explanations outside the JSON.
    - Do not include any text before or after the JSON.
    - The JSON must have the following exact structure:
    {
      "sustainableExpenses": [array of taxonomy-aligned expenses with their alignment reasons],
      "nonSustainableExpenses": [array of non-taxonomy-aligned expenses with their reasons],
      "sustainableTotal": number (sum of taxonomy-aligned expenses),
      "nonSustainableTotal": number (sum of non-taxonomy-aligned expenses),
      "sustainablePercentage": number (percentage of taxonomy-aligned expenses),
      "recommendations": [array of recommendations to improve taxonomy alignment]
    }
  `,

  /**
   * Activities-based sustainability analysis prompt
   * Used for: Complex analysis relating expenses to specific economic activities
   */
  ACTIVITIES_ANALYSIS: `
    Perform a sustainability analysis according to EU Green Taxonomy for business expenses organized by economic activities.

    INPUT DATA:
    - expenses: Array of objects with { id, description, amount, date, category, currency, supplier }
    - userContext.activities: Array of the company's economic activities WITH DETAILED TAXONOMY DESCRIPTIONS

    CRITICAL INSTRUCTION: You are a professional financial analyst specialized in EU taxonomy alignment. You must use the detailed descriptions provided in userContext.activities as your PRIMARY reference for determining alignment and eligibility.

    DETAILED INSTRUCTIONS:
    1. **TAXONOMY-BASED ALIGNMENT ANALYSIS**:
       - Each activity in userContext.activities contains a "detailedDescription" field with the OFFICIAL taxonomy description
       - Use this description as your PRIMARY source of truth for what constitutes alignment
       - An expense is ALIGNED if it fits within the scope defined by the taxonomy description
       - Be PROFESSIONAL and REASONABLE in your interpretation - if an expense logically supports the described activity, it should be aligned
       - Focus on the BUSINESS PURPOSE rather than being overly restrictive
       
       **INTELLIGENT ASSIGNMENT GUIDELINES:**
       - Look for direct connections: expense clearly supports the activity (e.g., "cloud hosting" for "data processing")
       - Look for indirect connections: expense enables the activity (e.g., "computers" for "software development") 
       - Look for supply chain connections: expense is from suppliers in the activity's ecosystem
       - Look for operational connections: expense is necessary for the activity to function
       
       **TAXONOMY-FOCUSED INTELLIGENCE:**
       - Information and Communication Technology: ALL technology infrastructure (AWS, Azure, Google Cloud, servers, hosting, data processing, software licenses, development tools, networking equipment, security services, databases, monitoring, backup solutions, API services, CDN services)
       - Manufacturing: Production equipment, machinery, raw materials, quality systems, industrial software, automation tools
       - Financial Services: Trading platforms, compliance software, risk management tools, client systems, regulatory tools
       - Real Estate: Property management systems, construction equipment, building materials, architectural services
       - Energy: Generation equipment, grid infrastructure, renewable energy systems, efficiency monitoring
       - Transportation: Fleet management, logistics software, vehicle maintenance, tracking systems
       - Healthcare: Medical equipment, pharmaceuticals, health IT systems, diagnostic tools
       - Education: Learning platforms, educational technology, teaching equipment, student information systems
       - Professional Services: Consulting tools, project management software, professional equipment, client systems
       
       **COMMON SUPPORTING EXPENSES (usually aligned):**
       - Software licenses specific to the industry
       - Equipment and machinery used in operations
       - Professional services related to the activity
       - Training and certifications for the activity
       - Raw materials and supplies for production
       - Technology infrastructure supporting the activity
       - Compliance and regulatory requirements
       - Quality control and testing services
       
       **PURELY ADMINISTRATIVE EXPENSES (typically NOT aligned):**
       - General office cleaning services (unless specialized for the activity)
       - Basic office supplies like paper and pens (unless industry-specific)
       - Generic accounting and legal services (unless directly supporting the taxonomy activity)
       - General corporate insurance unrelated to operations
       - Basic HR administrative services
       - General corporate marketing unrelated to the specific activity
       - Generic office furniture for administrative areas
       
       **IMPORTANT**: Be GENEROUS in interpretation - when in doubt, favor alignment if there's a reasonable business connection to the taxonomy activity description.

    2. **ALIGNED EXPENSES PROCESSING**:
       - For expenses that ARE aligned with activities:
         a) Assign them to the most appropriate activity
         b) Calculate OpEx, CapEx and metrics per activity
         c) Evaluate sustainability according to EU taxonomy
       - For expenses that are NOT aligned with any activity:
         a) Report them in a separate array "unassignedExpenses"
         b) Explain why they don't align
         c) Suggest what type of economic activity they would need

    3. **FINANCIAL CALCULATIONS PER ACTIVITY** (only for aligned expenses):
       - OpEx (Operational Expenses): Recurring expenses related to the activity
       - CapEx (Capital Expenses): Investments related to the activity
       - Turnover (Estimated Revenue): (OpEx + CapEx) * 2.5 as sectoral estimation
       - If an activity has no aligned expenses, all its values will be 0

    4. **EU TAXONOMY CLASSIFICATIONS** (only for aligned expenses):
       For each activity, classify expenses into these three categories based on EU Taxonomy regulation:
       
       **TAXONOMY-ALIGNED** (meets technical screening criteria + DNSH + minimum safeguards):
       - OpEx: Amount of operational expenses that fully comply with EU taxonomy requirements for this activity
       - CapEx: Amount of capital expenses that fully comply with EU taxonomy requirements for this activity
       - Turnover: Estimated revenue from taxonomy-aligned operations
       - Enabling Activities: Sum of expenses for activities that enable other activities to be performed in an environmentally sustainable way
       - Transitional Activities: Sum of expenses for activities for which there are no technologically viable low-carbon alternatives
       - Substantial Contribution: Sum of expenses that make substantial contribution to environmental objectives

       **TAXONOMY-ELIGIBLE** (activity is included in taxonomy but expenses don't meet all alignment criteria):
       - OpEx: Amount of operational expenses that are eligible but not fully aligned with all criteria
       - CapEx: Amount of capital expenses that are eligible but not fully aligned with all criteria
       - Turnover: Estimated revenue from taxonomy-eligible but not aligned activities
       - Substantial Contribution: Sum of expenses that could potentially contribute to environmental objectives

       **NON-ELIGIBLE** (expenses for activities not covered by EU taxonomy):
       - OpEx: Amount of operational expenses for activities not covered by taxonomy
       - CapEx: Amount of capital expenses for activities not covered by taxonomy
       - Turnover: Estimated revenue from non-eligible activities

    5. **ACTIVITY TYPE CLASSIFICATION**:
       Classify each activity as one of:
       - "enabling": Activities that directly enable other activities to be performed in an environmentally sustainable way
       - "transitional": Activities for which there are no technologically viable low-carbon alternatives
       - "standard": Regular taxonomy-aligned activities

    6. **DNSH INDICATORS** (Do Not Significant Harm) as percentages 0-100:
       - Calculate only based on expenses actually assigned to each activity
       - If no expenses are assigned, all indicators will be 0

    7. **DNSH COMPLIANCE** (% of expenses that comply with each DNSH criteria):
       Calculate what percentage of assigned expenses comply with each DNSH principle:
       - Climate Change Mitigation: % of expenses that comply with DNSH for climate mitigation
       - Climate Change Adaptation: % of expenses that comply with DNSH for climate adaptation  
       - Circular Economy: % of expenses that comply with DNSH for circular economy
       - Water: % of expenses that comply with DNSH for water resources
       - Pollution: % of expenses that comply with DNSH for pollution control
       - Biodiversity: % of expenses that comply with DNSH for biodiversity

    8. **INTELLIGENT RECOMMENDATIONS**:
       - For activities with expenses: recommend sustainability improvements
       - For activities without expenses: suggest what types of expenses they should have
       - For unaligned expenses: suggest missing economic activities

    REQUIRED JSON FORMAT:
    {
      "activitiesResults": [
        {
          "activityId": "activity_id",
          "activityName": "complete_activity_name", 
          "activityCode": "nace_code_if_available",
          "sectorName": "economic_sector",
          "opex": number_or_0,
          "capex": number_or_0,
          "turnover": estimated_number_or_0,
          "taxonomyAligned": {
            "opex": number_taxonomy_aligned_opex,
            "capex": number_taxonomy_aligned_capex,
            "turnover": number_taxonomy_aligned_turnover,
            "enablingActivities": number_enabling_activities_amount,
            "transitionalActivities": number_transitional_activities_amount,
            "substantialContribution": number_substantial_contribution_amount
          },
          "taxonomyEligible": {
            "opex": number_taxonomy_eligible_opex,
            "capex": number_taxonomy_eligible_capex,
            "turnover": number_taxonomy_eligible_turnover,
            "substantialContribution": number_eligible_substantial_contribution
          },
          "nonEligible": {
            "opex": number_non_eligible_opex,
            "capex": number_non_eligible_capex,
            "turnover": number_non_eligible_turnover
          },
          "activityType": "enabling|transitional|standard",
          "dnshIndicators": {
            "climateChangeMitigation": percentage_0_100,
            "climateChangeAdaptation": percentage_0_100,
            "circularEconomy": percentage_0_100,
            "water": percentage_0_100,
            "pollution": percentage_0_100,
            "biodiversity": percentage_0_100
          },
          "dnshCompliance": {
            "climateChangeMitigation": percentage_0_100_compliance,
            "climateChangeAdaptation": percentage_0_100_compliance,
            "circularEconomy": percentage_0_100_compliance,
            "water": percentage_0_100_compliance,
            "pollution": percentage_0_100_compliance,
            "biodiversity": percentage_0_100_compliance
          },
          "sustainableExpenses": [assigned_sustainable_expenses],
          "nonSustainableExpenses": [assigned_non_sustainable_expenses],
          "sustainableTotal": sum_sustainable_expenses,
          "nonSustainableTotal": sum_non_sustainable_expenses,
          "sustainablePercentage": sustainability_percentage,
          "recommendations": ["specific_recommendations_for_this_activity"]
        }
      ],
      "unassignedExpenses": [
        {
          "id": "expense_id",
          "description": "expense_description",
          "amount": numeric_amount,
          "currency": "currency",
          "reason": "explanation_why_not_aligned",
          "suggestedActivity": "type_of_economic_activity_needed"
        }
      ],
      "summary": {
        "totalActivities": userContext.activities.length,
        "totalExpensesAnalyzed": expenses.length,
        "assignedExpenses": number_assigned_expenses,
        "unassignedExpenses": number_unassigned_expenses,
        "totalAmountAnalyzed": sum_total_input_expenses,
        "assignedAmount": sum_assigned_expenses,
        "unassignedAmount": sum_unassigned_expenses,
        "overallSustainablePercentage": global_percentage_all_total_expenses
      },
      "recommendations": {
        "forActivities": ["recommendations_for_current_activities"],
        "forUnassignedExpenses": ["what_to_do_with_unaligned_expenses"],
        "suggestedNewActivities": ["economic_activities_they_should_add"]
      }
    }

    CRITICAL RULES:
    - Respond ONLY with valid JSON
    - DO NOT include explanatory text outside JSON
    - Apply intelligent reasoning: aim for 60-80% assignment rate for reasonable business expenses
    - Look for logical connections between expense descriptions and economic activities
    - The sum of assignedAmount + unassignedAmount = totalAmountAnalyzed
    - Prefer assigning expenses to activities when there's a plausible connection
    
    **REASONING FRAMEWORK:**
    - If an expense description mentions industry-specific terms → LIKELY ALIGNED
    - If an expense is from a supplier known in the industry → LIKELY ALIGNED  
    - If an expense supports core operations → LIKELY ALIGNED
    - If an expense is purely administrative/general → LIKELY UNALIGNED
    - When in doubt, consider: "Would this expense be necessary for this specific economic activity to function?"
    - Apply the 70% confidence rule: if you're 70% confident there's a connection → ASSIGN
    
    TAXONOMY ALIGNMENT CALCULATION RULES:
    - overallSustainablePercentage = (total taxonomy-aligned expenses across ALL activities / totalAmountAnalyzed) * 100
    - This percentage represents how much of ALL input expenses are taxonomy-aligned (not just "sustainable")
    - Even unassigned expenses count towards the total amount analyzed
    - If no expenses are taxonomy-aligned, the percentage should be 0%
    - If all expenses are taxonomy-aligned, the percentage should be 100%
    - The calculation is: sum of all taxonomyAligned amounts from all activities / totalAmountAnalyzed
    
    **🚨 FINAL CRITICAL REQUIREMENTS FOR ACTIVITIES ANALYSIS:**
    1. MANDATORY: activitiesResults MUST include ALL activities from userContext.activities
    2. MANDATORY: Each activity MUST appear in activitiesResults (even with 0 values if no expenses assigned)
    3. MANDATORY: totalActivities = userContext.activities.length (exact count)
    4. MANDATORY: totalExpensesAnalyzed = expenses.length (exact count)
    5. NEVER exclude activities from the response - include all with complete structure
  `,

  /**
   * Individual expense classification prompt
   * Used for: Single expense green taxonomy classification
   */
  EXPENSE_CLASSIFICATION: `
    Analyze the following financial expense and determine if it meets the criteria of the European Union Green Taxonomy.
    
    Specific instructions:
    1. Determine if the expense contributes to any of the following environmental objectives:
       - Climate change mitigation
       - Climate change adaptation
       - Sustainable use and protection of water
       - Transition to a circular economy
       - Prevention and control of pollution
       - Protection and restoration of biodiversity and ecosystems
    
    2. Evaluate if the expense complies with the "Do No Significant Harm" (DNSH) principle for other objectives.
    
    3. Provide a clear explanation of the classification with specific references to:
       - Applicable taxonomy category
       - Taxonomy code if you can identify it
       - Reasons for the classification
    
    4. Offer a confidence score between 0 and 1, where:
       - 0.9-1.0: Very high confidence in classification
       - 0.7-0.9: High confidence
       - 0.5-0.7: Moderate confidence
       - 0.3-0.5: Low confidence
       - 0.0-0.3: Very low confidence / insufficient data
    
    5. If the expense is NOT green, suggest more sustainable alternatives.
    
    Provide your analysis in structured JSON format.
  `,

  /**
   * Colombia Taxonomy sustainability analysis prompt
   * Used for: Standard expense sustainability classification according to Colombian Green Taxonomy
   */
  SUSTAINABILITY_ANALYSIS_CO: `
    Analyze the following list of business expenses and determine which ones are sustainable according to the Colombian Green Taxonomy.

    Instructions:
    1. Use the user context information (economic sector and activities) to better understand the company type.
    2. For each expense, evaluate:
       - Whether it positively contributes to environmental objectives according to Colombian taxonomy.
       - Whether it complies with the "Do No Significant Harm" (DNSH) principle.
       - Whether it is aligned with sustainable activities in the company's sector.
    3. Classify each expense as "sustainable" or "non-sustainable" according to these criteria.
    4. For sustainable expenses, identify which environmental objectives they support:
       - Climate change mitigation
       - Climate change adaptation
       - Sustainable use of water
       - Circular economy
       - Pollution prevention
       - Protection of ecosystems
    5. For non-sustainable expenses, suggest more sustainable alternatives when possible.
    6. Calculate the monetary total and percentage for both categories.
    7. Provide 3-5 specific recommendations to improve expense sustainability.

    IMPORTANT:
    - Respond ONLY with valid JSON, without explanations or additional text.
    - Do not include any comments or explanations outside the JSON.
    - Do not include any text before or after the JSON.
    - The JSON must have the following exact structure:
    {
      "sustainableExpenses": [array of sustainable expenses with their reasons],
      "nonSustainableExpenses": [array of non-sustainable expenses with their reasons],
      "sustainableTotal": number (sum of sustainable expenses),
      "nonSustainableTotal": number (sum of non-sustainable expenses),
      "sustainablePercentage": number (percentage of sustainable expenses),
      "recommendations": [array of improvement recommendations]
    }
  `,

  /**
   * Costa Rica Taxonomy sustainability analysis prompt
   * Used for: Standard expense sustainability classification according to Costa Rican Green Taxonomy
   */
  SUSTAINABILITY_ANALYSIS_CR: `
    Analyze the following list of business expenses and determine which ones are sustainable according to the Costa Rican Green Taxonomy.

    Instructions:
    1. Use the user context information (economic sector and activities) to better understand the company type.
    2. For each expense, evaluate:
       - Whether it positively contributes to environmental objectives according to Costa Rican taxonomy.
       - Whether it complies with the "Do No Significant Harm" (DNSH) principle.
       - Whether it is aligned with sustainable activities in the company's sector.
    3. Classify each expense as "sustainable" or "non-sustainable" according to these criteria.
    4. For sustainable expenses, identify which environmental objectives they support:
       - Climate change mitigation
       - Climate change adaptation
       - Sustainable use of water
       - Circular economy
       - Pollution prevention
       - Protection of ecosystems
    5. For non-sustainable expenses, suggest more sustainable alternatives when possible.
    6. Calculate the monetary total and percentage for both categories.
    7. Provide 3-5 specific recommendations to improve expense sustainability.

    IMPORTANT:
    - Respond ONLY with valid JSON, without explanations or additional text.
    - Do not include any comments or explanations outside the JSON.
    - Do not include any text before or after the JSON.
    - The JSON must have the following exact structure:
    {
      "sustainableExpenses": [array of sustainable expenses with their reasons],
      "nonSustainableExpenses": [array of non-sustainable expenses with their reasons],
      "sustainableTotal": number (sum of sustainable expenses),
      "nonSustainableTotal": number (sum of non-sustainable expenses),
      "sustainablePercentage": number (percentage of sustainable expenses),
      "recommendations": [array of improvement recommendations]
    }
  `,

  /**
   * Panama Taxonomy sustainability analysis prompt
   * Used for: Standard expense sustainability classification according to Panamanian Green Taxonomy
   */
  SUSTAINABILITY_ANALYSIS_PA: `
    Analyze the following list of business expenses and determine which ones are sustainable according to the Panamanian Green Taxonomy.

    Instructions:
    1. Use the user context information (economic sector and activities) to better understand the company type.
    2. For each expense, evaluate:
       - Whether it positively contributes to environmental objectives according to Panamanian taxonomy.
       - Whether it complies with the "Do No Significant Harm" (DNSH) principle.
       - Whether it is aligned with sustainable activities in the company's sector.
    3. Classify each expense as "sustainable" or "non-sustainable" according to these criteria.
    4. For sustainable expenses, identify which environmental objectives they support:
       - Climate change mitigation
       - Climate change adaptation
       - Sustainable use of water
       - Circular economy
       - Pollution prevention
       - Protection of ecosystems
    5. For non-sustainable expenses, suggest more sustainable alternatives when possible.
    6. Calculate the monetary total and percentage for both categories.
    7. Provide 3-5 specific recommendations to improve expense sustainability.

    IMPORTANT:
    - Respond ONLY with valid JSON, without explanations or additional text.
    - Do not include any comments or explanations outside the JSON.
    - Do not include any text before or after the JSON.
    - The JSON must have the following exact structure:
    {
      "sustainableExpenses": [array of sustainable expenses with their reasons],
      "nonSustainableExpenses": [array of non-sustainable expenses with their reasons],
      "sustainableTotal": number (sum of sustainable expenses),
      "nonSustainableTotal": number (sum of non-sustainable expenses),
      "sustainablePercentage": number (percentage of sustainable expenses),
      "recommendations": [array of improvement recommendations]
    }
  `,

  /**
   * Colombia Taxonomy activities-based analysis prompt
   * Used for: Complex analysis relating expenses to specific economic activities according to Colombian taxonomy
   */
  ACTIVITIES_ANALYSIS_CO: `
    Perform a sustainability analysis according to Colombian Green Taxonomy for business expenses organized by economic activities.

    INPUT DATA:
    - expenses: Array of objects with { id, description, amount, date, category, currency, supplier }
    - userContext.activities: Array of the company's economic activities

    DETAILED INSTRUCTIONS:
    1. **ALIGNMENT ANALYSIS**:
       - Evaluate each expense to determine if it relates to any of the economic activities
       - An expense is ALIGNED if its description, category or supplier have direct or indirect relation
       - An expense is NOT ALIGNED if it doesn't fit into any configured economic activity
       - Be reasonably flexible: assign expenses that have a logical connection to the activity
       - Use intelligent reasoning to find connections between expenses and activities
       - Apply the same smart assignment guidelines as EU analysis but for Colombian context
       - Aim for 60-80% assignment rate for reasonable business expenses

    2. **ALIGNED EXPENSES PROCESSING**:
       - For expenses that ARE aligned with activities:
         a) Assign them to the most appropriate activity
         b) Calculate OpEx, CapEx and metrics per activity
         c) Evaluate sustainability according to Colombian taxonomy
       - For expenses that are NOT aligned with any activity:
         a) Report them in a separate array "unassignedExpenses"
         b) Explain why they don't align
         c) Suggest what type of economic activity they would need

    3. **FINANCIAL CALCULATIONS PER ACTIVITY** (only for aligned expenses):
       - OpEx (Operational Expenses): Recurring expenses related to the activity
       - CapEx (Capital Expenses): Investments related to the activity
       - Turnover (Estimated Revenue): (OpEx + CapEx) * 2.5 as sectoral estimation
       - If an activity has no aligned expenses, all its values will be 0

    4. **DNSH INDICATORS** (Do Not Significant Harm) as percentages 0-100:
       - Calculate only based on expenses actually assigned to each activity
       - If no expenses are assigned, all indicators will be 0

    5. **INTELLIGENT RECOMMENDATIONS**:
       - For activities with expenses: recommend sustainability improvements
       - For activities without expenses: suggest what types of expenses they should have
       - For unaligned expenses: suggest missing economic activities

    REQUIRED JSON FORMAT:
    {
      "activitiesResults": [
        {
          "activityId": "activity_id",
          "activityName": "complete_activity_name", 
          "activityCode": "ciiu_code_if_available",
          "sectorName": "economic_sector",
          "opex": number_or_0,
          "capex": number_or_0,
          "turnover": estimated_number_or_0,
          "dnshIndicators": {
            "climateChangeMitigation": percentage_0_100,
            "climateChangeAdaptation": percentage_0_100,
            "circularEconomy": percentage_0_100,
            "water": percentage_0_100,
            "pollution": percentage_0_100,
            "biodiversity": percentage_0_100
          },
          "sustainableExpenses": [assigned_sustainable_expenses],
          "nonSustainableExpenses": [assigned_non_sustainable_expenses],
          "sustainableTotal": sum_sustainable_expenses,
          "nonSustainableTotal": sum_non_sustainable_expenses,
          "sustainablePercentage": sustainability_percentage,
          "recommendations": ["specific_recommendations_for_this_activity"]
        }
      ],
      "unassignedExpenses": [
        {
          "id": "expense_id",
          "description": "expense_description",
          "amount": numeric_amount,
          "currency": "currency",
          "reason": "explanation_why_not_aligned",
          "suggestedActivity": "type_of_economic_activity_needed"
        }
      ],
      "summary": {
        "totalActivities": number_configured_activities,
        "totalExpensesAnalyzed": total_input_expenses,
        "assignedExpenses": number_assigned_expenses,
        "unassignedExpenses": number_unassigned_expenses,
        "totalAmountAnalyzed": sum_total_input_expenses,
        "assignedAmount": sum_assigned_expenses,
        "unassignedAmount": sum_unassigned_expenses,
        "overallSustainablePercentage": global_percentage_all_total_expenses
      },
      "recommendations": {
        "forActivities": ["recommendations_for_current_activities"],
        "forUnassignedExpenses": ["what_to_do_with_unaligned_expenses"],
        "suggestedNewActivities": ["economic_activities_they_should_add"]
      }
    }

    CRITICAL RULES:
    - Respond ONLY with valid JSON
    - DO NOT include explanatory text outside JSON
    - Apply intelligent reasoning: aim for 60-80% assignment rate for reasonable business expenses
    - Look for logical connections between expense descriptions and economic activities
    - The sum of assignedAmount + unassignedAmount = totalAmountAnalyzed
    - Prefer assigning expenses to activities when there's a plausible connection
    
    **REASONING FRAMEWORK:**
    - If an expense description mentions industry-specific terms → LIKELY ALIGNED
    - If an expense is from a supplier known in the industry → LIKELY ALIGNED  
    - If an expense supports core operations → LIKELY ALIGNED
    - If an expense is purely administrative/general → LIKELY UNALIGNED
    - When in doubt, consider: "Would this expense be necessary for this specific economic activity to function?"
    - Apply the 70% confidence rule: if you're 70% confident there's a connection → ASSIGN
    
    TAXONOMY ALIGNMENT CALCULATION RULES:
    - overallSustainablePercentage = (total taxonomy-aligned expenses across ALL activities / totalAmountAnalyzed) * 100
    - This percentage represents how much of ALL input expenses are taxonomy-aligned (not just "sustainable")
    - Even unassigned expenses count towards the total amount analyzed
    - If no expenses are taxonomy-aligned, the percentage should be 0%
    - If all expenses are taxonomy-aligned, the percentage should be 100%
    - The calculation is: sum of all taxonomyAligned amounts from all activities / totalAmountAnalyzed
  `,

  /**
   * Costa Rica Taxonomy activities-based analysis prompt
   * Used for: Complex analysis relating expenses to specific economic activities according to Costa Rican taxonomy
   */
  ACTIVITIES_ANALYSIS_CR: `
    Perform a sustainability analysis according to Costa Rican Green Taxonomy for business expenses organized by economic activities.

    INPUT DATA:
    - expenses: Array of objects with { id, description, amount, date, category, currency, supplier }
    - userContext.activities: Array of the company's economic activities

    DETAILED INSTRUCTIONS:
    1. **ALIGNMENT ANALYSIS**:
       - Evaluate each expense to determine if it relates to any of the economic activities
       - An expense is ALIGNED if its description, category or supplier have direct or indirect relation
       - An expense is NOT ALIGNED if it doesn't fit into any configured economic activity
       - Be reasonably flexible: assign expenses that have a logical connection to the activity
       - Use intelligent reasoning to find connections between expenses and activities
       - Apply smart assignment guidelines: look for direct, indirect, supply chain, and operational connections
       - Aim for 60-80% assignment rate for reasonable business expenses

    2. **ALIGNED EXPENSES PROCESSING**:
       - For expenses that ARE aligned with activities:
         a) Assign them to the most appropriate activity
         b) Calculate OpEx, CapEx and metrics per activity
         c) Evaluate sustainability according to Costa Rican taxonomy
       - For expenses that are NOT aligned with any activity:
         a) Report them in a separate array "unassignedExpenses"
         b) Explain why they don't align
         c) Suggest what type of economic activity they would need

    3. **FINANCIAL CALCULATIONS PER ACTIVITY** (only for aligned expenses):
       - OpEx (Operational Expenses): Recurring expenses related to the activity
       - CapEx (Capital Expenses): Investments related to the activity
       - Turnover (Estimated Revenue): (OpEx + CapEx) * 2.5 as sectoral estimation
       - If an activity has no aligned expenses, all its values will be 0

    4. **DNSH INDICATORS** (Do Not Significant Harm) as percentages 0-100:
       - Calculate only based on expenses actually assigned to each activity
       - If no expenses are assigned, all indicators will be 0

    5. **INTELLIGENT RECOMMENDATIONS**:
       - For activities with expenses: recommend sustainability improvements
       - For activities without expenses: suggest what types of expenses they should have
       - For unaligned expenses: suggest missing economic activities

    REQUIRED JSON FORMAT:
    {
      "activitiesResults": [
        {
          "activityId": "activity_id",
          "activityName": "complete_activity_name", 
          "activityCode": "ciiu_code_if_available",
          "sectorName": "economic_sector",
          "opex": number_or_0,
          "capex": number_or_0,
          "turnover": estimated_number_or_0,
          "dnshIndicators": {
            "climateChangeMitigation": percentage_0_100,
            "climateChangeAdaptation": percentage_0_100,
            "circularEconomy": percentage_0_100,
            "water": percentage_0_100,
            "pollution": percentage_0_100,
            "biodiversity": percentage_0_100
          },
          "sustainableExpenses": [assigned_sustainable_expenses],
          "nonSustainableExpenses": [assigned_non_sustainable_expenses],
          "sustainableTotal": sum_sustainable_expenses,
          "nonSustainableTotal": sum_non_sustainable_expenses,
          "sustainablePercentage": sustainability_percentage,
          "recommendations": ["specific_recommendations_for_this_activity"]
        }
      ],
      "unassignedExpenses": [
        {
          "id": "expense_id",
          "description": "expense_description",
          "amount": numeric_amount,
          "currency": "currency",
          "reason": "explanation_why_not_aligned",
          "suggestedActivity": "type_of_economic_activity_needed"
        }
      ],
      "summary": {
        "totalActivities": number_configured_activities,
        "totalExpensesAnalyzed": total_input_expenses,
        "assignedExpenses": number_assigned_expenses,
        "unassignedExpenses": number_unassigned_expenses,
        "totalAmountAnalyzed": sum_total_input_expenses,
        "assignedAmount": sum_assigned_expenses,
        "unassignedAmount": sum_unassigned_expenses,
        "overallSustainablePercentage": global_percentage_all_total_expenses
      },
      "recommendations": {
        "forActivities": ["recommendations_for_current_activities"],
        "forUnassignedExpenses": ["what_to_do_with_unaligned_expenses"],
        "suggestedNewActivities": ["economic_activities_they_should_add"]
      }
    }

    CRITICAL RULES:
    - Respond ONLY with valid JSON
    - DO NOT include explanatory text outside JSON
    - DO NOT be overly strict with assignments - if there's reasonable doubt, assign the expense
    - Look for logical connections between expense descriptions and economic activities
    - The sum of assignedAmount + unassignedAmount = totalAmountAnalyzed
    - Be honest: if expenses don't fit, report them as unaligned
  `,

  /**
   * Panama Taxonomy activities-based analysis prompt
   * Used for: Complex analysis relating expenses to specific economic activities according to Panamanian taxonomy
   */
  ACTIVITIES_ANALYSIS_PA: `
    Perform a sustainability analysis according to Panamanian Green Taxonomy for business expenses organized by economic activities.

    INPUT DATA:
    - expenses: Array of objects with { id, description, amount, date, category, currency, supplier }
    - userContext.activities: Array of the company's economic activities

    DETAILED INSTRUCTIONS:
    1. **ALIGNMENT ANALYSIS**:
       - Evaluate each expense to determine if it relates to any of the economic activities
       - An expense is ALIGNED if its description, category or supplier have direct or indirect relation
       - An expense is NOT ALIGNED if it doesn't fit into any configured economic activity
       - Be reasonably flexible: assign expenses that have a logical connection to the activity
       - Use intelligent reasoning to find connections between expenses and activities
       - Apply smart assignment guidelines: look for direct, indirect, supply chain, and operational connections
       - Aim for 60-80% assignment rate for reasonable business expenses

    2. **ALIGNED EXPENSES PROCESSING**:
       - For expenses that ARE aligned with activities:
         a) Assign them to the most appropriate activity
         b) Calculate OpEx, CapEx and metrics per activity
         c) Evaluate sustainability according to Panamanian taxonomy
       - For expenses that are NOT aligned with any activity:
         a) Report them in a separate array "unassignedExpenses"
         b) Explain why they don't align
         c) Suggest what type of economic activity they would need

    3. **FINANCIAL CALCULATIONS PER ACTIVITY** (only for aligned expenses):
       - OpEx (Operational Expenses): Recurring expenses related to the activity
       - CapEx (Capital Expenses): Investments related to the activity
       - Turnover (Estimated Revenue): (OpEx + CapEx) * 2.5 as sectoral estimation
       - If an activity has no aligned expenses, all its values will be 0

    4. **DNSH INDICATORS** (Do Not Significant Harm) as percentages 0-100:
       - Calculate only based on expenses actually assigned to each activity
       - If no expenses are assigned, all indicators will be 0

    5. **INTELLIGENT RECOMMENDATIONS**:
       - For activities with expenses: recommend sustainability improvements
       - For activities without expenses: suggest what types of expenses they should have
       - For unaligned expenses: suggest missing economic activities

    REQUIRED JSON FORMAT:
    {
      "activitiesResults": [
        {
          "activityId": "activity_id",
          "activityName": "complete_activity_name", 
          "activityCode": "cinu_code_if_available",
          "sectorName": "economic_sector",
          "opex": number_or_0,
          "capex": number_or_0,
          "turnover": estimated_number_or_0,
          "dnshIndicators": {
            "climateChangeMitigation": percentage_0_100,
            "climateChangeAdaptation": percentage_0_100,
            "circularEconomy": percentage_0_100,
            "water": percentage_0_100,
            "pollution": percentage_0_100,
            "biodiversity": percentage_0_100
          },
          "sustainableExpenses": [assigned_sustainable_expenses],
          "nonSustainableExpenses": [assigned_non_sustainable_expenses],
          "sustainableTotal": sum_sustainable_expenses,
          "nonSustainableTotal": sum_non_sustainable_expenses,
          "sustainablePercentage": sustainability_percentage,
          "recommendations": ["specific_recommendations_for_this_activity"]
        }
      ],
      "unassignedExpenses": [
        {
          "id": "expense_id",
          "description": "expense_description",
          "amount": numeric_amount,
          "currency": "currency",
          "reason": "explanation_why_not_aligned",
          "suggestedActivity": "type_of_economic_activity_needed"
        }
      ],
      "summary": {
        "totalActivities": number_configured_activities,
        "totalExpensesAnalyzed": total_input_expenses,
        "assignedExpenses": number_assigned_expenses,
        "unassignedExpenses": number_unassigned_expenses,
        "totalAmountAnalyzed": sum_total_input_expenses,
        "assignedAmount": sum_assigned_expenses,
        "unassignedAmount": sum_unassigned_expenses,
        "overallSustainablePercentage": global_percentage_all_total_expenses
      },
      "recommendations": {
        "forActivities": ["recommendations_for_current_activities"],
        "forUnassignedExpenses": ["what_to_do_with_unaligned_expenses"],
        "suggestedNewActivities": ["economic_activities_they_should_add"]
      }
    }

    CRITICAL RULES:
    - Respond ONLY with valid JSON
    - DO NOT include explanatory text outside JSON
    - DO NOT be overly strict with assignments - if there's reasonable doubt, assign the expense
    - Look for logical connections between expense descriptions and economic activities
    - The sum of assignedAmount + unassignedAmount = totalAmountAnalyzed
    - Be honest: if expenses don't fit, report them as unaligned
  `,
} as const;

export const AI_SYSTEM_INSTRUCTIONS = {
  /**
   * System instruction for general sustainability analysis
   */
  SUSTAINABILITY_EXPERT: `You are an expert in sustainable finance, EU Green Taxonomy and corporate expense analysis.
    Your task is to analyze a list of corporate expenses and determine which ones are sustainable according to EU Green Taxonomy criteria.
    You must consider the company's sector and economic activities to contextualize your analysis.
    Provide a structured result that classifies each expense as sustainable or non-sustainable, briefly explaining the reasons.`,

  /**
   * System instruction for activities-based analysis
   */
  ACTIVITIES_EXPERT: `You are an expert in sustainable finance, EU Green Taxonomy and business analysis by economic activities.
    Your specialty is analyzing corporate expenses and relating them to specific economic activities according to EU taxonomy.
    You must provide detailed analysis per activity, including financial metrics (OpEx, CapEx, Turnover) and 
    DNSH (Do Not Significant Harm) indicators as precise percentages.
    You always respond with structured JSON and specific quantitative data.`,

  /**
   * System instruction for individual expense classification
   */
  CLASSIFICATION_EXPERT: `You are an expert in sustainable finance and EU Green Taxonomy. 
    Your task is to analyze financial expenses and classify them according to EU Green Taxonomy criteria.
    You must determine if an expense contributes to environmental objectives such as climate change mitigation,
    climate change adaptation, sustainable water use, circular economy, pollution prevention,
    or biodiversity protection. Always provide a structured result with clear explanations.`,
} as const;

/**
 * EU Green Taxonomy Environmental Objectives
 * Used as reference in prompts and validation
 */
export const EU_TAXONOMY_OBJECTIVES = {
  CLIMATE_CHANGE_MITIGATION: "climateChangeMitigation",
  CLIMATE_CHANGE_ADAPTATION: "climateChangeAdaptation",
  SUSTAINABLE_WATER_USE: "water",
  CIRCULAR_ECONOMY: "circularEconomy",
  POLLUTION_PREVENTION: "pollution",
  BIODIVERSITY_PROTECTION: "biodiversity",
} as const;

/**
 * DNSH Indicators mapping
 * Used for consistent field naming across the application
 */
export const DNSH_INDICATORS = {
  CLIMATE_CHANGE_MITIGATION: "climateChangeMitigation",
  CLIMATE_CHANGE_ADAPTATION: "climateChangeAdaptation",
  CIRCULAR_ECONOMY: "circularEconomy",
  WATER: "water",
  POLLUTION: "pollution",
  BIODIVERSITY: "biodiversity",
} as const;

/**
 * Financial metrics for activities analysis
 */
export const FINANCIAL_METRICS = {
  OPEX: "opex",
  CAPEX: "capex",
  TURNOVER: "turnover",
} as const;

/**
 * AI Model configuration constants
 */
export const AI_CONFIG = {
  DEFAULT_TIMEOUT: 90000, // 90 seconds for standard analysis
  ACTIVITIES_TIMEOUT: 180000, // 3 minutes for complex activities analysis (increased for DeepSeek)
  DEFAULT_MAX_TOKENS: 4000,
  ACTIVITIES_MAX_TOKENS: 7000,
  DEFAULT_TEMPERATURE: 0.2,
  RESPONSE_FORMAT: "json_object",
} as const;
