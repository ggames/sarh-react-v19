import { Controller, useForm } from "react-hook-form"
import AgentAutocomplete from "../../components/ui/AgentAutocomplete"
import { Input } from "../../components/ui/Input"
import { Label } from "../../components/ui/Label"
import { Button } from "../../components/ui/Button"
import { useAppDispatch, useAppSelector } from "../../hooks/store"
import { addOrganizationalUnit, fetchOrganizationalById, updateOrganizationaUnit } from "../../features/organization/organizationalThunk"
import { OrganizationalUnit } from "../../models/organizationalUnit"
import { AgentWithId } from "../../models/agent"
import { useNavigate, useParams } from "react-router-dom"
import { useEffect } from "react"
import { RootState } from "../../features"
import { toast } from "react-toastify"




export const OrganizationalUnitFC = ({ mode }: { mode: "edit" | "create" }) => {

  interface OrganizationalFields {
    id: number;
    nameUnit: string;
    director: AgentWithId;
    viceDirector?: AgentWithId;
  }

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const dispatch = useAppDispatch();

  const { organizational } = useAppSelector((state: RootState) => state.organizationals);

  const { control, watch, register, handleSubmit, setValue, formState: { errors} } = useForm<OrganizationalFields>();

  const directorDetails = watch('director');
  const viceDirectorDetails = watch('viceDirector');

  useEffect(() => {
    if (mode === "edit" && id) {
      dispatch(fetchOrganizationalById({ organizational_id: Number(id) }));
    }
  }, [id, mode, dispatch]);


  useEffect(() => {
    if (mode === "edit" && organizational) {
      setValue("id", organizational.id);
      setValue("nameUnit", organizational.nameUnit);
      setValue("director", organizational?.director);
      setValue("viceDirector", organizational.viceDirector ?? undefined);
    }

  }, [mode, organizational, setValue]);

  const organizationSubmit = async (data: OrganizationalFields) => {
    const organizational: OrganizationalUnit = {
      nameUnit: data.nameUnit,
      director: data.director,
      viceDirector: data.viceDirector
    };

    if (mode === "edit" && id) {
      try {
        await dispatch(updateOrganizationaUnit({ organizationalId: Number(id), organizational: organizational })).unwrap();
        toast.success("Departamento académico actualizado exitosamente");
        navigate(-1);
      } catch (error) {
        if (error instanceof Error) {
          toast.error(error.message);
        } else {
          toast.error("Error al actualizar el departamento");
        }
      }
    } else {
      try {
        await dispatch(addOrganizationalUnit(organizational)).unwrap();
        toast.success("Departamento académico creado exitosamente");
        navigate(-1);
      } catch (error) {
        if (error instanceof Error) {
          toast.error(error.message);
        } else {
          toast.error("Error al crear el departamento");
        }
      }
    }
  }


  return (
    <div>
      <div className="flex justify-between items-center p-2 mb-1 border border-gray-200 bg-[#cddafd] rounded-t-lg">
        <h5 className="text-1xl font-bold text-gray-700 dark:text-white">
          {mode === "create" ? "Nuevo Departamento Academico" : "Editar Departamento Academico"}
        </h5>
        <Button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors shadow-sm"
        >
          ← Volver
        </Button>
      </div>
      <div className="p-6 space-y-6">
        <form onSubmit={handleSubmit(organizationSubmit)}>
          <div className="grid grid-cols-3">
            <div className="mb-4">
              <Label htmlFor="nameUnit">Departamento academico</Label>
              <Input
                {...register("nameUnit", {
                  required: "El nombre de departamento es un dato obligatorio",
                })} className="py-1 outline-green-500"
              />
              { errors.nameUnit && (<p className="text-red-500">{ errors.nameUnit.message}</p>)
              }
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Label htmlFor="director">Director Departamento</Label>
              <Controller
                name="director"
                control={control}
                render={({ field: { onChange } }) => (
                  <div className="flex items-center space-x-2">
                    <AgentAutocomplete onSelect={(a) => onChange(a)} />
                  </div>
                )}
              />
              { errors.director?.id && (<p className="text-red-500">{errors.director.id.message}</p> )}
            </div>
            <h5 className="col-span-3">Información de Director</h5>

            <div className="card col-[1/2] pl-2">
              <Label>Apellido</Label>
              <span>{directorDetails?.lastname}</span>
            </div>
            <div className="card col-[2/2] pl-2">
              <Label>Nombres</Label>
              <span>{directorDetails?.firstname}</span>
            </div>
            <div className="card col-[3/3] pl-2">
              <Label>Documento</Label>
              <span>{directorDetails?.document}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Label htmlFor="viceDirector">Vicedirector Departamento</Label>
              <Controller
                name="viceDirector"
                control={control}
                render={({ field: { onChange } }) => (
                  <div className="flex items-center space-x-2">
                    <AgentAutocomplete onSelect={(a) => onChange(a)} />
                    <div className="flex-1"></div>
                  </div>
                )}
              />
            </div>
            <h5 className="col-span-3">Información de Vicedirector</h5>

            <div className="card col-[1/2] pl-2">
              <Label>Apellido</Label>
              <span>{viceDirectorDetails?.lastname}</span>
            </div>
            <div className="card col-[2/2] pl-2">
              <Label>Nombres</Label>
              <span>{viceDirectorDetails?.firstname}</span>
            </div>
            <div className="card col-[3/3] pl-2">
              <Label>Documento</Label>
              <span>{viceDirectorDetails?.document}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="submit"
              className="text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-200 font-medium rounded-lg text-sm px-5 py-2.5 text-center cursor-pointer shadow-sm transition-colors"
            >
              {mode === "create" ? "Agregar" : "Actualizar"}
            </Button>
            <Button
              type="button"
              onClick={() => navigate(-1)}
              className="text-white bg-gray-500 hover:bg-gray-600 focus:ring-4 focus:ring-gray-200 font-medium rounded-lg text-sm px-5 py-2.5 text-center cursor-pointer shadow-sm transition-colors"
            >
              Volver
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
