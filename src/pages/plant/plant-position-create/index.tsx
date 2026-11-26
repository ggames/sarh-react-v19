import { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { FormProvider } from "react-hook-form";
import { FaSave } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Button from "../../../components/ui/Button";
import { PersonalDataTab } from "./PersonalDataTab";
import { PlantDataTab } from "./PlantDataTab";
import { PositionTab } from "./PositionTab";
import { usePlantPositionCreateForm } from "./usePlantPositionCreateForm";

export const PlantPositionCreate = () => {
  const [activeTab, setActiveTab] = useState("tab1");
  const navigate = useNavigate();
  const { methods, onSubmit, onError } =
    usePlantPositionCreateForm(setActiveTab);

  return (
    <div>
      <div className="flex justify-between items-center p-2 mb-6 border border-gray-200 bg-[#cddafd] rounded-t-lg">
        <h5 className="text-1xl font-bold text-gray-700 dark:text-white">
          Planta de cargos
        </h5>
        <Button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors shadow-sm"
        >
          ← Volver
        </Button>
      </div>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit, onError)}>
          <Tabs.Root
            value={activeTab}
            onValueChange={setActiveTab}
            className="mb-4"
          >
            <Tabs.TabsList className="flex space-x-5">
              <Tabs.Trigger
                value="tab1"
                className="py-2 px-4 rounded-md border border-gray-300 focus:outline outline-offset-2 outline-pink-500"
              >
                Datos Personales
              </Tabs.Trigger>
              <Tabs.Trigger
                value="tab2"
                className="py-2 px-4 rounded-md border border-gray-300 focus:outline outline-offset-2 outline-pink-500"
              >
                Información de Cargo
              </Tabs.Trigger>
              <Tabs.Trigger
                value="tab3"
                className="py-2 px-4 rounded-md border border-gray-300 focus:outline outline-offset-2 outline-pink-500"
              >
                Información de Planta
              </Tabs.Trigger>
            </Tabs.TabsList>

            <Tabs.Content value="tab1" className="pt-4 min-h-[400px]">
              <PersonalDataTab />
            </Tabs.Content>
            <Tabs.Content value="tab2" className="pt-4 min-h-[400px]">
              <PositionTab />
            </Tabs.Content>
            <Tabs.Content value="tab3" className="pt-4 min-h-[400px]">
              <PlantDataTab />
            </Tabs.Content>
          </Tabs.Root>
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              className="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 font-medium rounded-lg inline-flex text-sm px-5 py-2.5 items-center gap-2 cursor-pointer shadow-sm transition-colors"
            >
              Agregar <FaSave />
            </Button>
            <Button
              type="button"
              onClick={() => navigate(-1)}
              className="text-white bg-gray-500 hover:bg-gray-600 focus:ring-4 focus:ring-gray-200 font-medium rounded-lg inline-flex text-sm px-5 py-2.5 items-center gap-2 cursor-pointer shadow-sm transition-colors"
            >
              Volver
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
};
