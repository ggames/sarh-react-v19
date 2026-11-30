import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { Input } from "../../../components/ui/Input";
import { Label } from "../../../components/ui/Label";
import { Select } from "../../../components/ui/Select";
import { TextArea } from "../../../components/ui/TextArea";
import { CharacterPlant } from "../../../constants/CharacterPlant";
import { PlantStatus } from "../../../constants/PlantStatus";
import { RootState } from "../../../features";
import { fetchSuborganizationalUnits } from "../../../features/suborganizational/suborganizationalThunk";
import { useAppDispatch, useAppSelector } from "../../../hooks/store";
import { PlantPositionCreateForm } from "./plantPositionCreateSchema";

export const PlantDataTab = () => {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<PlantPositionCreateForm>();

  const currentStatus = watch("currentStatus");
  const requiresCese =
    currentStatus === PlantStatus.FINALIZADO ||
    currentStatus === PlantStatus.RENUNCIA;
  const requiresLicense =
    currentStatus === PlantStatus.LICENCIA_TRANSITORIA;
  const requiresSuspension = currentStatus === PlantStatus.SUSPENDIDO;

  const dispatch = useAppDispatch();
  const { suborganizationalDTOs } = useAppSelector(
    (state: RootState) => state.suborganizationals
  );

  useEffect(() => {
    dispatch(fetchSuborganizationalUnits());
  }, [dispatch]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-3 m-4">
        <div>
          <Label htmlFor="characterPlant">Caract. Planta</Label>
          <Select {...register("characterPlant")}>
            <option value="">Seleccionar</option>
            {Object.values(CharacterPlant).map((charac) => (
              <option key={charac} value={charac}>
                {charac}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="currentStatus">Estado Actual</Label>
          <Select {...register("currentStatus")}>
            <option value="">Seleccionar</option>
            {Object.values(PlantStatus).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="">Departamento</Label>
          <Select
            {...register("organizationalSubUnit", { valueAsNumber: true })}
          >
            <option value="">Seleccionar</option>
            {suborganizationalDTOs.map((suborg) => (
              <option key={suborg.id} value={suborg.id}>
                {suborg.nameSubUnit}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 m-4">
        <div>
          <Label htmlFor="dateFrom">Fecha Desde</Label>
          <Input type="date" {...register("dateFrom")} />
          {errors.dateFrom && (
            <p className="text-red-500">Debe ingresar una fecha valida</p>
          )}
        </div>
        <div>
          <Label htmlFor="dateTo">Fecha Cese{requiresCese ? " *" : ""}</Label>
          <Input type="date" {...register("dateTo")} />
          {errors.dateTo && <p className="text-red-500">Fecha de cese inválida</p>}
        </div>
        <div>
          <Label htmlFor="licenseDate">
            Fecha Licencia Transitoria{requiresLicense ? " *" : ""}
          </Label>
          <Input type="date" {...register("licenseDate")} />
          {errors.licenseDate && (
            <p className="text-red-500">
              La licencia debe estar dentro del periodo de la designación
            </p>
          )}
        </div>
        <div>
          <Label htmlFor="suspensionDate">
            Fecha de Suspensión{requiresSuspension ? " *" : ""}
          </Label>
          <Input type="date" {...register("suspensionDate")} />
          {errors.suspensionDate && (
            <p className="text-red-500">
              La suspensión debe estar dentro del periodo de la designación
            </p>
          )}
        </div>
      </div>

      <div className="m-4">
        <Label htmlFor="reasonForMovement">Razón de Movimiento</Label>
        <TextArea {...register("reasonForMovement")} />
        {errors.reasonForMovement && (
          <p className="text-red-500">Debe ingresar una razón valida</p>
        )}
      </div>
    </div>
  );
};
