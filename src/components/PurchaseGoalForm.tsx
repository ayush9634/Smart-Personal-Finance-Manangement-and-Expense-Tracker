import { useState } from "react";
import { motion } from "framer-motion";
import { Calculator, Calendar, DollarSign, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PurchaseGoal } from "@/pages/Advisor";

interface PurchaseGoalFormProps {
  onSubmit: (goal: PurchaseGoal) => void;
  isLoading?: boolean;
}

const PurchaseGoalForm = ({ onSubmit, isLoading = false }: PurchaseGoalFormProps) => {
  const [formData, setFormData] = useState<PurchaseGoal>({
    productName: '',
    productCost: 0,
    targetDate: ''
  });

  const handleInputChange = (field: keyof PurchaseGoal, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.productName && formData.productCost > 0 && formData.targetDate) {
      onSubmit(formData);
    }
  };

  // Calculate minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="card-elegant max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl flex items-center justify-center space-x-2">
            <Calculator className="h-6 w-6 text-primary" />
            <span>Purchase Goal Calculator</span>
          </CardTitle>
          <CardDescription>
            Tell us about your purchase goal and get personalized recommendations
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Product Name */}
            <div className="space-y-2">
              <Label htmlFor="productName" className="flex items-center space-x-2">
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                <span>Product Name</span>
              </Label>
              <Input
                id="productName"
                type="text"
                placeholder="e.g., iPhone 15 Pro, MacBook Air, Car..."
                value={formData.productName}
                onChange={(e) => handleInputChange('productName', e.target.value)}
                className="text-base"
                required
              />
            </div>

            {/* Product Cost */}
            <div className="space-y-2">
              <Label htmlFor="productCost" className="flex items-center space-x-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <span>Product Cost</span>
              </Label>
              <div className="relative">
                <Input
                  id="productCost"
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder="0.00"
                  value={formData.productCost || ''}
                  onChange={(e) => handleInputChange('productCost', parseFloat(e.target.value) || 0)}
                  className="text-base pl-8"
                  required
                />
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            {/* Target Date */}
            <div className="space-y-2">
              <Label htmlFor="targetDate" className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Target Purchase Date</span>
              </Label>
              <Input
                id="targetDate"
                type="date"
                min={today}
                value={formData.targetDate}
                onChange={(e) => handleInputChange('targetDate', e.target.value)}
                className="text-base"
                required
              />
            </div>

            {/* Summary Preview */}
            {formData.productName && formData.productCost > 0 && formData.targetDate && (
              <motion.div
                className="bg-muted/50 p-4 rounded-lg border"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
              >
                <h4 className="font-semibold text-foreground mb-2">Goal Summary</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p><span className="font-medium">Product:</span> {formData.productName}</p>
                  <p><span className="font-medium">Cost:</span> ${formData.productCost.toLocaleString()}</p>
                  <p><span className="font-medium">Target Date:</span> {new Date(formData.targetDate).toLocaleDateString()}</p>
                  <p><span className="font-medium">Months to Save:</span> {Math.ceil(
                    (new Date(formData.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30)
                  )} months</p>
                </div>
              </motion.div>
            )}

            {/* Submit Button */}
            <Button 
              type="submit" 
              className="btn-primary w-full text-base py-3"
              disabled={!formData.productName || !formData.productCost || !formData.targetDate || isLoading}
            >
              <Calculator className="h-4 w-4 mr-2" />
              {isLoading ? 'Analyzing...' : 'Get Purchase Recommendations'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PurchaseGoalForm;