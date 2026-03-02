'use client'

import { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Step {
  id: number
  title: string
  description: string
}

interface StepWizardProps {
  steps: Step[]
  currentStep: number
  children: ReactNode
  onStepChange: (step: number) => void
  canProceed: boolean
}

export function StepWizard({
  steps,
  currentStep,
  children,
  onStepChange,
  canProceed,
}: StepWizardProps) {
  const progress = ((currentStep) / steps.length) * 100

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* 步骤指示器 */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`flex items-center ${
                step.id <= currentStep ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                  step.id < currentStep
                    ? 'bg-primary text-primary-foreground'
                    : step.id === currentStep
                    ? 'border-primary bg-background'
                    : 'border-muted'
                }`}
              >
                {step.id < currentStep ? '✓' : step.id}
              </div>
              <span className="ml-2 hidden sm:block">{step.title}</span>
            </div>
          ))}
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* 步骤内容 */}
      <div className="min-h-[400px]">{children}</div>

      {/* 导航按钮 */}
      <div className="flex justify-between mt-8">
        <Button
          variant="outline"
          onClick={() => onStepChange(currentStep - 1)}
          disabled={currentStep === 1}
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          上一步
        </Button>
        <Button
          onClick={() => onStepChange(currentStep + 1)}
          disabled={!canProceed}
        >
          {currentStep === steps.length ? '完成' : '下一步'}
          {currentStep < steps.length && <ChevronRight className="w-4 h-4 ml-2" />}
        </Button>
      </div>
    </div>
  )
}
