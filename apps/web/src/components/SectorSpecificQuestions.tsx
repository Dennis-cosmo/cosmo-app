'use client';

import { useState, useEffect } from 'react';
import { UseFormRegister } from 'react-hook-form';
import { ifrsMetrics } from '../data/ifrs-metrics';

interface SectorSpecificQuestionsProps {
  sector: string;
  activity: string;
  register: UseFormRegister<any>;
}

export default function SectorSpecificQuestions({ sector, activity, register }: SectorSpecificQuestionsProps) {
  const [metrics, setMetrics] = useState<any[]>([]);

  useEffect(() => {
    if (!sector || !activity) return;

    const industry = ifrsMetrics.find(
      (i) => i.name.toLowerCase() === sector.toLowerCase()
    );
    
    if (!industry) return;

    const activityData = industry.activities.find(
      (a) => a.name.toLowerCase() === activity.toLowerCase()
    );

    if (activityData) {
      setMetrics(activityData.metrics);
    }
  }, [sector, activity]);

  if (!metrics.length) return null;

  return (
    <div className="bg-gray-900/50 rounded-xl p-6 border border-gray-700/50 space-y-6">
      <h3 className="text-xl font-semibold text-white">
        Industry-Specific Metrics
      </h3>
      
      {metrics.map((metric, index) => (
        <div key={index} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-white">
              {metric.disclosureTopic}
            </label>
            <p className="text-sm text-gray-400">
              {metric.metric}
            </p>
            <textarea
              {...register(`sectorMetrics.${index}.value`)}
              rows={3}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:border-primary-green/30 focus:ring-1 focus:ring-primary-green/30"
              placeholder="Enter your response here..."
            />
          </div>
        </div>
      ))}
    </div>
  );
}
