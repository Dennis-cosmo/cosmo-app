import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
// Removed toast dependency

// Static schema for type inference
const IFRSSchema = z.object({
  sector: z.string(),
  activity: z.string(),
  reportingPeriodStart: z.date(),
  reportingPeriodEnd: z.date(),
  sustainabilityReport: z.object({
    governance: z.object({
      description: z.string(),
      processes: z.string(),
      responsibilities: z.string(),
      oversight: z.string(),
    }),
    strategy: z.object({
      description: z.string(),
      timeHorizons: z.string(),
      risks: z.string(),
      opportunities: z.string(),
      impact: z.string(),
    }),
    riskManagement: z.object({
      processes: z.string(),
      integration: z.string(),
      identification: z.string(),
      prioritization: z.string(),
    }),
    metrics: z.object({
      targets: z.array(z.string()),
      performance: z.record(z.number()),
      methodologies: z.string(),
    }),
  }),
  climateReport: z.object({
    strategy: z.object({
      transition: z.string(),
      physicalRisks: z.string(),
      opportunities: z.string(),
      resilience: z.string(),
    }),
    riskManagement: z.object({
      processes: z.string(),
      integration: z.string(),
      mitigation: z.string(),
    }),
    metrics: z.object({
      emissions: z.object({
        scope1: z.number(),
        scope2: z.number(),
        scope3: z.number(),
      }),
      targets: z.object({
        shortTerm: z.string(),
        mediumTerm: z.string(),
        longTerm: z.string(),
      }),
    }),
  }),
});

export type IFRSFormData = z.infer<typeof IFRSSchema>;

const createIFRSSchema = (t: (key: string) => string) => {
  return z.object({
    sector: z.string().min(1, t('ifrs.validation.required')),
    activity: z.string().min(1, t('ifrs.validation.required')),
    reportingPeriodStart: z.date({
      required_error: t('ifrs.validation.required'),
      invalid_type_error: t('ifrs.validation.invalid_date'),
    }),
    reportingPeriodEnd: z.date({
      required_error: t('ifrs.validation.required'),
      invalid_type_error: t('ifrs.validation.invalid_date'),
    }),
    sustainabilityReport: z.object({
      governance: z.object({
        description: z.string().min(1, t('ifrs.validation.required')),
        processes: z.string().min(1, t('ifrs.validation.required')),
        responsibilities: z.string().min(1, t('ifrs.validation.required')),
        oversight: z.string().min(1, t('ifrs.validation.required')),
      }),
      strategy: z.object({
        description: z.string().min(1, t('ifrs.validation.required')),
        timeHorizons: z.string().min(1, t('ifrs.validation.required')),
        risks: z.string().min(1, t('ifrs.validation.required')),
        opportunities: z.string().min(1, t('ifrs.validation.required')),
        impact: z.string().min(1, t('ifrs.validation.required')),
      }),
      riskManagement: z.object({
        processes: z.string().min(1, t('ifrs.validation.required')),
        integration: z.string().min(1, t('ifrs.validation.required')),
        identification: z.string().min(1, t('ifrs.validation.required')),
        prioritization: z.string().min(1, t('ifrs.validation.required')),
      }),
      metrics: z.object({
        targets: z.array(z.string()).min(1, t('ifrs.validation.required')),
        performance: z.record(z.number()),
        methodologies: z.string().min(1, t('ifrs.validation.required')),
      }),
    }),
    climateReport: z.object({
      strategy: z.object({
        transition: z.string().min(1, t('ifrs.validation.required')),
        physicalRisks: z.string().min(1, t('ifrs.validation.required')),
        opportunities: z.string().min(1, t('ifrs.validation.required')),
        resilience: z.string().min(1, t('ifrs.validation.required')),
      }),
      riskManagement: z.object({
        processes: z.string().min(1, t('ifrs.validation.required')),
        integration: z.string().min(1, t('ifrs.validation.required')),
        mitigation: z.string().min(1, t('ifrs.validation.required')),
      }),
      metrics: z.object({
        emissions: z.object({
          scope1: z.number().min(0),
          scope2: z.number().min(0),
          scope3: z.number().min(0),
        }),
        targets: z.object({
          shortTerm: z.string().min(1, t('ifrs.validation.required')),
          mediumTerm: z.string().min(1, t('ifrs.validation.required')),
          longTerm: z.string().min(1, t('ifrs.validation.required')),
        }),
      }),
    }),
  });
};

// Type is inferred from static schema above

export const useIFRSForm = () => {
  const { t } = useTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reportUrl, setReportUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<IFRSFormData>({
    resolver: zodResolver(createIFRSSchema(t) as any),
    defaultValues: {
      sustainabilityReport: {
        metrics: {
          targets: [],
          performance: {},
        },
      },
    },
  });

  const onSubmit = async (data: IFRSFormData) => {
    try {
      setIsSubmitting(true);
      setError(null);
      
      const response = await fetch('/api/ifrs/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(t("ifrs.error.description"));
      }

      const result = await response.json();
      setReportUrl(result.pdfUrl);

    } catch (error) {
      console.error('Error:', error);
      setError(error instanceof Error ? error.message : t("ifrs.error.description"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    form,
    isSubmitting,
    reportUrl,
    error,
    onSubmit: form.handleSubmit(onSubmit),
  };
};
