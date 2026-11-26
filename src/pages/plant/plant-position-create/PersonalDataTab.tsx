import { Controller, useFormContext } from "react-hook-form";
import AgentAutocomplete from "../../../components/ui/AgentAutocomplete";
import { Input } from "../../../components/ui/Input";
import { Label } from "../../../components/ui/Label";
import { Select } from "../../../components/ui/Select";
import { DocumentType } from "../../../constants/DocumentType";
import { PlantPositionCreateForm } from "./plantPositionCreateSchema";

export const PersonalDataTab = () => {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<PlantPositionCreateForm>();
  const agent = watch("agent");

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 m-4 mb-10">
        <Controller
          name="agent"
          control={control}
          render={({ field: { onChange } }) => (
            <div className="flex-1">
              <AgentAutocomplete onSelect={(a) => onChange(a)} />
            </div>
          )}
        />

        {errors.agent?.id && (
          <p className="text-red-500 text-sm mt-1">{errors.agent.id.message}</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 m-4">
        <div>
          <Label htmlFor="firstname">Nombre: </Label>
          <Input value={agent?.firstname} readOnly disabled />
        </div>

        <div>
          <Label htmlFor="lastname">Apellido: </Label>
          <Input value={agent?.lastname} readOnly disabled />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 m-4">
        <div>
          <Label htmlFor="documenttype">Tipo Doc. </Label>
          <Select value={agent?.documenttype} disabled>
            {DocumentType.map((doctype, key) => (
              <option key={key} value={doctype}>
                {doctype}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="document">Documento: </Label>
          <Input value={agent?.document} readOnly disabled />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 m-4">
        <div>
          <Label htmlFor="address">Domicilio: </Label>
          <Input value={agent?.address} readOnly disabled />
        </div>

        <div>
          <Label htmlFor="email">Correo Electronico </Label>
          <Input value={agent?.email} readOnly disabled />
        </div>
      </div>
    </div>
  );
};
