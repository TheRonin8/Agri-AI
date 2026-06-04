import { useState } from 'react';
import { useSensorData } from '../hooks/useSensorData';
import axios from 'axios';
import { Leaf, FlaskConical, Download } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SOIL_TYPES = ['Sandy', 'Loamy', 'Black', 'Red', 'Clayey'];
const CROP_TYPES = [
  'rice',
  'maize',
  'wheat',
  'cotton',
  'chickpea',
  'kidneybeans',
  'mungbean',
  'blackgram',
  'lentil',
  'banana',
  'mango',
  'grapes',
];

export const Predict = () => {
  const { sensorData } = useSensorData();

  // Crop prediction state
  const [cropInputs, setCropInputs] = useState({
    N: 90,
    P: 42,
    K: 43,
    temperature: 25,
    humidity: 80,
    ph: 6.5,
    rainfall: 200,
  });
  const [cropResult, setCropResult] = useState(null);
  const [cropLoading, setCropLoading] = useState(false);

  // Fertilizer prediction state
  const [fertilizerInputs, setFertilizerInputs] = useState({
    temperature: 25,
    humidity: 70,
    moisture: 40,
    soil_type: 'Loamy',
    crop_type: 'Wheat',
    N: 40,
    K: 40,
    P: 40,
  });
  const [fertilizerResult, setFertilizerResult] = useState(null);
  const [fertilizerLoading, setFertilizerLoading] = useState(false);

  const autoFillCrop = () => {
    if (sensorData) {
      setCropInputs({
        N: sensorData.N,
        P: sensorData.P,
        K: sensorData.K,
        temperature: sensorData.temperature,
        humidity: sensorData.humidity,
        ph: sensorData.ph,
        rainfall: sensorData.rainfall,
      });
    }
  };

  const autoFillFertilizer = () => {
    if (sensorData) {
      setFertilizerInputs({
        temperature: sensorData.temperature,
        humidity: sensorData.humidity,
        moisture: sensorData.moisture || 40,
        soil_type: sensorData.soil_type || 'Loamy',
        crop_type: sensorData.crop_type || 'Wheat',
        N: sensorData.N,
        K: sensorData.K,
        P: sensorData.P,
      });
    }
  };

  const predictCrop = async () => {
    setCropLoading(true);
    try {
      const response = await axios.post(`${API}/predict/crop`, cropInputs);
      setCropResult(response.data);
    } catch (err) {
      console.error('Crop prediction error:', err);
    } finally {
      setCropLoading(false);
    }
  };

  const predictFertilizer = async () => {
    setFertilizerLoading(true);
    try {
      const response = await axios.post(`${API}/predict/fertilizer`, fertilizerInputs);
      setFertilizerResult(response.data);
    } catch (err) {
      console.error('Fertilizer prediction error:', err);
    } finally {
      setFertilizerLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 lg:p-12 animate-in" data-testid="predict-page">
      {/* Header with Icon Overlay */}
      <div className="mb-12 flex flex-col md:flex-row md:items-center gap-8 bg-[#F9F8F6] p-8 rounded-2xl border border-[#E5E3DB] relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-[0.03] pointer-events-none">
          <Leaf size={300} className="text-[#2D5A27] -rotate-12 translate-x-20 -translate-y-20" />
        </div>

        <div className="relative z-10 w-40 h-40 flex-shrink-0 bg-white rounded-2xl border border-[#E5E3DB] p-4 shadow-sm flex items-center justify-center">
          <img
            src="https://static.prod-images.emergentagent.com/jobs/da4e975c-9df9-44d8-bda1-9c1458732cb8/images/d7f91cbbaaf9347e123ff478b1f5d717c5030af638510fbbf7b765507582722b.png"
            alt="Agricultural prediction"
            className="w-full h-full object-contain mix-blend-multiply"
          />
        </div>

        <div className="relative z-10">
          <h1
            className="text-4xl sm:text-5xl tracking-tighter font-medium text-[#1A1D1A] mb-3"
            style={{ fontFamily: 'Cabinet Grotesk' }}
          >
            Manual Prediction
          </h1>
          <p className="text-lg leading-relaxed text-[#5C625A] max-w-2xl">
            Fine-tune soil parameters to discover optimal growth conditions or diagnose nutritional deficiencies.
          </p>
        </div>
      </div>

      <Tabs defaultValue="crop" className="w-full">
        <TabsList className="bg-[#F0EFEA] border border-[#E5E3DB] p-1 rounded-lg">
          <TabsTrigger
            value="crop"
            className="data-[state=active]:bg-white data-[state=active]:text-[#1A1D1A] rounded-md"
            data-testid="tab-crop"
          >
            <Leaf className="w-4 h-4 mr-2" />
            Crop Prediction
          </TabsTrigger>
          <TabsTrigger
            value="fertilizer"
            className="data-[state=active]:bg-white data-[state=active]:text-[#1A1D1A] rounded-md"
            data-testid="tab-fertilizer"
          >
            <FlaskConical className="w-4 h-4 mr-2" />
            Fertilizer Prediction
          </TabsTrigger>
        </TabsList>

        {/* Crop Prediction Tab */}
        <TabsContent value="crop" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Form */}
            <div className="bg-white border border-[#E5E3DB] rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3
                  className="text-xl font-medium text-[#1A1D1A]"
                  style={{ fontFamily: 'Cabinet Grotesk' }}
                >
                  Input Parameters
                </h3>
                <button
                  onClick={autoFillCrop}
                  disabled={!sensorData}
                  className="text-sm text-[#2D5A27] hover:text-[#22441D] disabled:opacity-50"
                  data-testid="autofill-crop-button"
                >
                  Auto-fill from sensors
                </button>
              </div>

              <div className="space-y-6">
                {Object.entries(cropInputs).map(([key, value]) => (
                  <div key={key}>
                    <label className="text-sm font-medium text-[#1A1D1A] mb-2 block capitalize">
                      {key} {key === 'temperature' && '(°C)'} {['N', 'P', 'K'].includes(key) && '(mg/kg)'}
                      {key === 'humidity' && '(%)'} {key === 'rainfall' && '(mm)'}
                    </label>
                    <div className="flex items-center space-x-4">
                      <Slider
                        value={[value]}
                        onValueChange={(val) => setCropInputs({ ...cropInputs, [key]: val[0] })}
                        min={key === 'ph' ? 0 : key === 'temperature' ? -10 : 0}
                        max={
                          key === 'ph'
                            ? 14
                            : key === 'temperature'
                            ? 50
                            : key === 'humidity'
                            ? 100
                            : key === 'rainfall'
                            ? 500
                            : 150
                        }
                        step={0.1}
                        className="flex-1"
                      />
                      <input
                        type="number"
                        value={value}
                        onChange={(e) =>
                          setCropInputs({ ...cropInputs, [key]: parseFloat(e.target.value) || 0 })
                        }
                        className="w-20 bg-white border border-[#E5E3DB] rounded-lg px-3 py-1.5 text-sm"
                        step="0.1"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={predictCrop}
                disabled={cropLoading}
                className="w-full mt-6 bg-[#2D5A27] text-white hover:bg-[#22441D] transition-colors rounded-lg px-6 py-3 font-medium disabled:opacity-50"
                data-testid="predict-crop-button"
              >
                {cropLoading ? 'Predicting...' : 'Predict Crop'}
              </button>
            </div>

            {/* Result Card */}
            <div className="bg-white border border-[#E5E3DB] rounded-xl p-6">
              <h3
                className="text-xl font-medium text-[#1A1D1A] mb-6"
                style={{ fontFamily: 'Cabinet Grotesk' }}
              >
                Prediction Result
              </h3>

              {cropResult ? (
                <div>
                  <div className="mb-6">
                    <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-2">
                      Recommended Crop
                    </p>
                    <h2
                      className="text-3xl font-medium text-[#1A1D1A] mb-3 capitalize"
                      style={{ fontFamily: 'Cabinet Grotesk' }}
                      data-testid="crop-result"
                    >
                      {cropResult.crop}
                    </h2>
                    <div className="w-full bg-[#F0EFEA] rounded-full h-3 overflow-hidden mb-2">
                      <div
                        className="h-full bg-[#2D5A27] rounded-full transition-all duration-500"
                        style={{ width: `${cropResult.confidence * 100}%` }}
                      />
                    </div>
                    <p className="text-sm text-[#8A9188]">
                      {(cropResult.confidence * 100).toFixed(1)}% confidence
                    </p>
                  </div>

                  {cropResult.top_3_predictions && cropResult.top_3_predictions.length > 1 && (
                    <div className="space-y-6">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-3">
                          Top 3 Predictions
                        </p>
                        <div className="space-y-3">
                          {cropResult.top_3_predictions.map((pred, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between p-3 bg-[#F9F8F6] rounded-lg border border-[#E5E3DB]/50"
                            >
                              <span className="text-sm font-medium text-[#1A1D1A] capitalize">
                                {idx + 1}. {pred.crop}
                              </span>
                              <span className="text-sm text-[#8A9188]">
                                {(pred.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 bg-[#2D5A27]/5 rounded-xl border border-[#2D5A27]/10">
                        <p className="text-xs font-bold text-[#2D5A27] uppercase tracking-wider mb-2">Scientific Insight</p>
                        <p className="text-xs leading-relaxed text-[#5C625A]">
                          Based on the provided {cropInputs.ph} pH and {cropInputs.temperature}°C environment,
                          {cropResult.crop} shows the highest metabolic compatibility.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-[#8A9188]">Enter parameters and click "Predict Crop" to see results</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* Fertilizer Prediction Tab */}
        <TabsContent value="fertilizer" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Form */}
            <div className="bg-white border border-[#E5E3DB] rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3
                  className="text-xl font-medium text-[#1A1D1A]"
                  style={{ fontFamily: 'Cabinet Grotesk' }}
                >
                  Input Parameters
                </h3>
                <button
                  onClick={autoFillFertilizer}
                  disabled={!sensorData}
                  className="text-sm text-[#2D5A27] hover:text-[#22441D] disabled:opacity-50"
                  data-testid="autofill-fertilizer-button"
                >
                  Auto-fill from sensors
                </button>
              </div>

              <div className="space-y-6">
                {/* Numeric inputs */}
                {['temperature', 'humidity', 'moisture', 'N', 'K', 'P'].map((key) => (
                  <div key={key}>
                    <label className="text-sm font-medium text-[#1A1D1A] mb-2 block capitalize">
                      {key} {key === 'temperature' && '(°C)'} {['N', 'P', 'K'].includes(key) && '(mg/kg)'}
                      {['humidity', 'moisture'].includes(key) && '(%)'}
                    </label>
                    <div className="flex items-center space-x-4">
                      <Slider
                        value={[fertilizerInputs[key]]}
                        onValueChange={(val) => setFertilizerInputs({ ...fertilizerInputs, [key]: val[0] })}
                        min={key === 'temperature' ? -10 : 0}
                        max={key === 'temperature' ? 50 : ['humidity', 'moisture'].includes(key) ? 100 : 150}
                        step={0.1}
                        className="flex-1"
                      />
                      <input
                        type="number"
                        value={fertilizerInputs[key]}
                        onChange={(e) =>
                          setFertilizerInputs({
                            ...fertilizerInputs,
                            [key]: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-20 bg-white border border-[#E5E3DB] rounded-lg px-3 py-1.5 text-sm"
                        step="0.1"
                      />
                    </div>
                  </div>
                ))}

                {/* Soil Type Dropdown */}
                <div>
                  <label className="text-sm font-medium text-[#1A1D1A] mb-2 block">Soil Type</label>
                  <select
                    value={fertilizerInputs.soil_type}
                    onChange={(e) => setFertilizerInputs({ ...fertilizerInputs, soil_type: e.target.value })}
                    className="w-full bg-white border border-[#E5E3DB] rounded-lg px-4 py-2.5"
                  >
                    {SOIL_TYPES.map((soil) => (
                      <option key={soil} value={soil}>
                        {soil}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Crop Type Dropdown */}
                <div>
                  <label className="text-sm font-medium text-[#1A1D1A] mb-2 block">Crop Type</label>
                  <select
                    value={fertilizerInputs.crop_type}
                    onChange={(e) => setFertilizerInputs({ ...fertilizerInputs, crop_type: e.target.value })}
                    className="w-full bg-white border border-[#E5E3DB] rounded-lg px-4 py-2.5"
                  >
                    {CROP_TYPES.map((crop) => (
                      <option key={crop} value={crop}>
                        {crop}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={predictFertilizer}
                disabled={fertilizerLoading}
                className="w-full mt-6 bg-[#2D5A27] text-white hover:bg-[#22441D] transition-colors rounded-lg px-6 py-3 font-medium disabled:opacity-50"
                data-testid="predict-fertilizer-button"
              >
                {fertilizerLoading ? 'Predicting...' : 'Predict Fertilizer'}
              </button>
            </div>

            {/* Result Card */}
            <div className="bg-white border border-[#E5E3DB] rounded-xl p-6">
              <h3
                className="text-xl font-medium text-[#1A1D1A] mb-6"
                style={{ fontFamily: 'Cabinet Grotesk' }}
              >
                Prediction Result
              </h3>

              {fertilizerResult ? (
                <div>
                  <div className="mb-6">
                    <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-2">
                      Recommended Fertilizer
                    </p>
                    <h2
                      className="text-3xl font-medium text-[#1A1D1A] mb-3"
                      style={{ fontFamily: 'Cabinet Grotesk' }}
                      data-testid="fertilizer-result"
                    >
                      {fertilizerResult.fertilizer}
                    </h2>
                    <div className="w-full bg-[#F0EFEA] rounded-full h-3 overflow-hidden mb-2">
                      <div
                        className="h-full bg-[#2D5A27] rounded-full transition-all duration-500"
                        style={{ width: `${fertilizerResult.confidence * 100}%` }}
                      />
                    </div>
                    <p className="text-sm text-[#8A9188]">
                      {(fertilizerResult.confidence * 100).toFixed(1)}% confidence
                    </p>
                  </div>

                  {fertilizerResult.top_3_predictions && fertilizerResult.top_3_predictions.length > 1 && (
                    <div className="space-y-6">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#8A9A86] mb-3">
                          Top 3 Predictions
                        </p>
                        <div className="space-y-3">
                          {fertilizerResult.top_3_predictions.map((pred, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between p-3 bg-[#F9F8F6] rounded-lg border border-[#E5E3DB]/50"
                            >
                              <span className="text-sm font-medium text-[#1A1D1A]">
                                {idx + 1}. {pred.fertilizer}
                              </span>
                              <span className="text-sm text-[#8A9188]">
                                {(pred.confidence * 100).toFixed(1)}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 bg-[#7E9AA6]/5 rounded-xl border border-[#7E9AA6]/10">
                        <p className="text-xs font-bold text-[#7E9AA6] uppercase tracking-wider mb-2">Fertilization Strategy</p>
                        <p className="text-xs leading-relaxed text-[#5C625A]">
                          To optimize {fertilizerInputs.crop_type} yield in {fertilizerInputs.soil_type} soil,
                          {fertilizerResult.fertilizer} is recommended to balance the NPK ratio.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-[#8A9188]">
                    Enter parameters and click "Predict Fertilizer" to see results
                  </p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};