'use client'

import { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'

interface Step {
  id: number
  title: string
  description: string
  icon: string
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
  return (
    <div className="w-full">
      {/* Step Indicator - HMI Style */}
      <div className="glass-card rounded-2xl p-6 mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, idx) => (
            <div key={step.id} className="flex items-center flex-1">
              {/* Step Circle */}
              <button
                onClick={() => step.id < currentStep && onStepChange(step.id)}
                className={`relative flex items-center justify-center transition-all duration-300 ${
                  step.id < currentStep 
                    ? 'cursor-pointer' 
                    : step.id === currentStep 
                    ? '' 
                    : 'cursor-default'
                }`}
              >
                {/* Outer glow for active */}
                {step.id === currentStep && (
                  <div className="absolute w-14 h-14 rounded-full bg-primary/20 animate-pulse-glow" />
                )}
                
                {/* Main circle */}
                <div
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold transition-all duration-300 ${
                    step.id < currentStep
                      ? 'bg-primary text-primary-foreground glow-cyan'
                      : step.id === currentStep
                      ? 'glass-card border-2 border-primary text-primary'
                      : 'glass border border-border/50 text-muted-foreground'
                  }`}
                >
                  {step.id < currentStep ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    step.icon
                  )}
                </div>
              </button>
              
              {/* Step Label */}
              <div className="ml-3 hidden md:block">
                <p className={`font-medium text-sm ${
                  step.id <= currentStep ? 'text-foreground' : 'text-muted-foreground'
                }`}>
                  {step.title}
                </p>
                <p className="text-xs text-muted-foreground">{step.description}</p>
              </div>
              
              {/* Connector Line */}
              {idx < steps.length - 1 && (
                <div className="flex-1 mx-4 h-1 rounded-full overflow-hidden bg-muted/30">
                  <div
                    className={`h-full bg-gradient-to-r from-primary to-primary/50 transition-all duration-500 ${
                      step.id < currentStep ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
        
        {/* Mobile Step Title */}
        <div className="md:hidden mt-4 text-center">
          <p className="font-medium text-primary">{steps[currentStep - 1]?.title}</p>
          <p className="text-xs text-muted-foreground">{steps[currentStep - 1]?.description}</p>
        </div>
      </div>

      {/* Content Card */}
      <div className="glass-card rounded-2xl p-6 md:p-8 min-h-[400px]">
        {children}
      </div>

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        <Button
          variant="outline"
          onClick={() => onStepChange(currentStep - 1)}
          disabled={currentStep === 1}
          className="glass hover:bg-white/10 disabled:opacity-30 border-border/50 px-6"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          上一步
        </Button>
        
        <Button
          onClick={() => onStepChange(currentStep + 1)}
          disabled={!canProceed}
          className={`px-8 ${
            canProceed 
              ? 'bg-primary hover:bg-primary/90 text-primary-foreground glow-cyan' 
              : 'opacity-50'
          }`}
        >
          {currentStep === steps.length ? '完成设计' : '下一步'}
          {currentStep < steps.length && <ChevronRight className="w-4 h-4 ml-2" />}
        </Button>
      </div>
    </div>
  )
}
