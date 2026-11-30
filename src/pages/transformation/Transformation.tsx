import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
//import { useTransformationAction } from "../../features/transformation/useTransformationAction";
import { useAppDispatch } from "../../hooks/store";
import { BodyResolutions } from "../../constants/BodyResolutions";
import { useForm } from "react-hook-form";
import { SelectYears } from "../../components/ui/SelectYears";
import { TextArea } from "../../components/ui/TextArea";
import { Select } from "../../components/ui/Select";
import { addTransformation } from "../../features/transformation/transformationThunk";
import { Button } from "../../components/ui/Button";
import { FaSave } from "react-icons/fa";

import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Transformation() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  interface TransformationFields {
    id: number;
    bodyResolutions: (typeof BodyResolutions)[number];
    resolutionNo: string;
    resolutionYear: string;
    date: string | undefined;
    reason: string;
    pdfFile?: FileList;
  }

  const { register, handleSubmit } = useForm<TransformationFields>();

  const onSubmit = async (data: TransformationFields) => {
    if (!data.bodyResolutions || data.bodyResolutions === "-1") {
      toast.error("Debe seleccionar un órgano emisor");
      return;
    }
    if (!data.resolutionNo?.trim()) {
      toast.error("Debe ingresar el número de resolución");
      return;
    }
    if (!data.resolutionYear || data.resolutionYear === "-1") {
      toast.error("Debe seleccionar el año de resolución");
      return;
    }

    const resolutionNumber = `${data.bodyResolutions} ${data.resolutionNo}/${data.resolutionYear}`;

    try {
      await dispatch(
        addTransformation({
          resolutionNumber,
          date: data.date,
          reason: data.reason,
          pdfFile: data.pdfFile?.[0],
        })
      ).unwrap();

      toast.success("Transformación creada con éxito");
      navigate(-1);
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center p-2 mb-1 border border-gray-200 bg-[#cddafd] rounded-t-lg">
        <h5 className="text-1xl font-bold text-gray-700 dark:text-white">
          Nueva Transformación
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
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-4 gap-3">
            <div>
              <Label htmlFor="bodyResolutions">Organo Emisor</Label>
              <Select {...register("bodyResolutions")}>
                <option value="-1">Elegir un organismo</option>
                {BodyResolutions.map((organ, index) => (
                  <option key={index} value={organ}>
                    {organ}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="resolutionNo">Nro Resolución</Label>
              <Input {...register("resolutionNo")} />
            </div>
            <div>
              <Label htmlFor="resolutionYear">Año Res.</Label>

              <SelectYears {...register("resolutionYear")} />
            </div>
            <div>
              <Label htmlFor="date">Fecha Resol.</Label>
              <Input type="date" {...register("date")} />
            </div>
          </div>
          <div className="mt-6">
            <Label htmlFor="reason">Motivo</Label>

            <TextArea
              {...register("reason")}
              className="shadow-sm bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-cyan-600 focus:border-cyan-600 block w-full p-2.5"
            />
          </div>

          <div className="mt-6">
            <Label htmlFor="pdfFile">PDF de la resolución (creación o supresión de cargos)</Label>
            <input
              id="pdfFile"
              type="file"
              accept="application/pdf,.pdf"
              {...register("pdfFile")}
              className="mt-1 block w-full text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div className="mt-6 flex items-center gap-3">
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
      </div>
    </div>
  );
}
