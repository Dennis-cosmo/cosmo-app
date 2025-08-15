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
    Analyze the following list of business expenses and determine which ones are sustainable according to the European Union Green Taxonomy.

    Instructions:
    1. Use the user context information (economic sector and activities) to better understand the company type.
    2. For each expense, evaluate:
       - Whether it positively contributes to environmental objectives according to EU taxonomy.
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
   * Activities-based sustainability analysis prompt
   * Used for: Complex analysis relating expenses to specific economic activities
   */
  ACTIVITIES_ANALYSIS: `
    Perform a sustainability analysis according to EU Green Taxonomy for business expenses organized by economic activities.

    INPUT DATA:
    - expenses: Array of objects with { id, description, amount, date, category, currency, supplier }
    - userContext.activities: Array of the company's economic activities

    DETAILED INSTRUCTIONS:
    1. **ALIGNMENT ANALYSIS**:
       - Evaluate each expense to determine if it relates to any of the economic activities
       - An expense is ALIGNED if its description, category or supplier have direct or indirect relation
       - An expense is NOT ALIGNED if it doesn't fit into any configured economic activity
       - Be strict: only assign expenses that really make sense for each activity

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
       - OpEx: Amount of operational expenses that fully comply with EU taxonomy requirements
       - CapEx: Amount of capital expenses that fully comply with EU taxonomy requirements  
       - Turnover: Estimated revenue from taxonomy-aligned activities
       - Enabling Activities: Sum of expenses for activities that enable other activities to be performed in an environmentally sustainable way
       - Transitional Activities: Sum of expenses for activities for which there are no technologically viable low-carbon alternatives
       - Substantial Contribution: Sum of expenses that make substantial contribution to environmental objectives

       **TAXONOMY-ELIGIBLE** (included in taxonomy but not meeting all criteria):
       - OpEx: Amount of operational expenses that are eligible but not aligned
       - CapEx: Amount of capital expenses that are eligible but not aligned
       - Turnover: Estimated revenue from taxonomy-eligible activities  
       - Substantial Contribution: Sum of expenses that could contribute to environmental objectives

       **NON-ELIGIBLE** (not covered by EU taxonomy):
       - OpEx: Amount of operational expenses not covered by taxonomy
       - CapEx: Amount of capital expenses not covered by taxonomy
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
        "totalActivities": number_configured_activities,
        "totalExpensesAnalyzed": total_input_expenses,
        "assignedExpenses": number_assigned_expenses,
        "unassignedExpenses": number_unassigned_expenses,
        "totalAmountAnalyzed": sum_total_input_expenses,
        "assignedAmount": sum_assigned_expenses,
        "unassignedAmount": sum_unassigned_expenses,
        "overallSustainablePercentage": global_percentage_only_assigned_expenses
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
    - DO NOT force assignments that don't make sense
    - It's better to report expenses as unaligned than make incorrect forced assignments
    - The sum of assignedAmount + unassignedAmount = totalAmountAnalyzed
    - Be honest: if expenses don't fit, report them as unassigned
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
       - Be strict: only assign expenses that really make sense for each activity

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
        "overallSustainablePercentage": global_percentage_only_assigned_expenses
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
    - DO NOT force assignments that don't make sense
    - It's better to report expenses as unaligned than make incorrect forced assignments
    - The sum of assignedAmount + unassignedAmount = totalAmountAnalyzed
    - Be honest: if expenses don't fit, report them as unassigned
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
       - Be strict: only assign expenses that really make sense for each activity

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
        "overallSustainablePercentage": global_percentage_only_assigned_expenses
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
    - DO NOT force assignments that don't make sense
    - It's better to report expenses as unaligned than make incorrect forced assignments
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
       - Be strict: only assign expenses that really make sense for each activity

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
        "overallSustainablePercentage": global_percentage_only_assigned_expenses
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
    - DO NOT force assignments that don't make sense
    - It's better to report expenses as unaligned than make incorrect forced assignments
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
