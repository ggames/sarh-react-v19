import { useNavigate, useParams } from "react-router-dom";
// import { usePlantPositionAction } from '../../features/plant/usePlantPositionAction';

import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { RootState } from "../../features";
import { useEffect, useState, useMemo } from "react";
// import { usePlantHistoryAction } from "../../features/planthistory/usePlantHistoryAction";
// Replace react-hook-form with usePlantPositionForm
import { usePlantPositionForm } from '@/hooks/usePlantPositionForm';

import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";

import { Select } from "../../components/ui/Select";
import { PlantStatus } from "../../constants/PlantStatus";
import {
  computeAvailablePoints,
  toCharacterPlantApi,
  toPlantStatusApi,
  toPlantStatusForm,
} from "../../domain/plant/plantPosition";
import { fetchPlantsOfPositionById, updatePlantPosition } from "../../features/plant/plantPositionThunk";
import { PlantPositionRequest } from "../../models/plant-position";
import { fetchPlantHistoryLast, fetchPlantHistoryList } from "../../features/planthistory/PlantHistoryThunk";
import { DocumentType } from "../../constants/DocumentType";
import { Spinner } from "../../components/ui/Spinner";
import { toast } from "react-toastify";
import Pagination from "../../components/ui/Pagination";
import Button from '@/components/ui/Button';

interface PlantEditableFields {
  id: number;
  positionId: number;
  agentId: number;
  organizationalSubUnitId?: number;
  characterPlantID?: string;
  currentStatusID?: string;
  dateFrom?: string | undefined;
  dateTo?: string | undefined;
  licenseDate?: string | undefined;
  suspensionDate?: string | undefined;
}

export const PlantPositionUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // const { fetchPlantPositionById, updatePlantPosition } = usePlantPositionAction();
  // const { fetchPlantHistoryList, fetchPlantHistoryLast } = usePlantHistoryAction();

  const dispatch = useAppDispatch();
  const { plant } = useAppSelector((state: RootState) => state.plants);
  const { plantHistories, plantHistory, loading } = useAppSelector((state: RootState) => state.planthistory);

  const { values, setValues, handleChange } = usePlantPositionForm<PlantEditableFields>({
    id: 0,
    positionId: 0,
    agentId: 0,
    organizationalSubUnitId: undefined,
    characterPlantID: undefined,
    currentStatusID: undefined,
    dateFrom: '',
    dateTo: '',
    licenseDate: '',
    suspensionDate: ''
  });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const paginatedHistories = useMemo(() => {
    if (!Array.isArray(plantHistories)) return [];
    const start = (page - 1) * pageSize;
    return plantHistories.slice(start, start + pageSize);
  }, [plantHistories, page, pageSize]);

  const requiresCese =
    values.currentStatusID === PlantStatus.FINALIZADO ||
    values.currentStatusID === PlantStatus.RENUNCIA;
  const requiresLicense =
    values.currentStatusID === PlantStatus.LICENCIA_TRANSITORIA;
  const requiresSuspension =
    values.currentStatusID === PlantStatus.SUSPENDIDO;
  const estadoHistorial = toPlantStatusForm(plantHistory?.plantStatus);
  const esReincorporacion =
    values.currentStatusID === PlantStatus.ACTIVO &&
    (estadoHistorial === PlantStatus.LICENCIA_TRANSITORIA ||
      estadoHistorial === PlantStatus.SUSPENDIDO);
  const licenseOutOfRange = Boolean(
    values.licenseDate &&
      (values.licenseDate < (values.dateFrom ?? "") ||
        (values.dateTo && values.licenseDate > values.dateTo))
  );
  const suspensionOutOfRange = Boolean(
    values.suspensionDate &&
      (values.suspensionDate < (values.dateFrom ?? "") ||
        (values.dateTo && values.suspensionDate > values.dateTo))
  );

  // Load plant data
  useEffect(() => {
    if (id) {
      dispatch(fetchPlantsOfPositionById({ plantId: Number(id) }));
      dispatch(fetchPlantHistoryList({ planthistory_id: Number(id) }));
      dispatch(fetchPlantHistoryLast({ planthistory_id: Number(id) }));
    }
  }, [id, dispatch]);

  // Populate form values when plant data loads
  useEffect(() => {
    if (!plant) return;
    const estadoPlanta = toPlantStatusForm(plant.currentStatusID);
    const estadoHistorialActual = toPlantStatusForm(plantHistory?.plantStatus);
    const esLicencia =
      estadoPlanta === PlantStatus.LICENCIA_TRANSITORIA ||
      estadoHistorialActual === PlantStatus.LICENCIA_TRANSITORIA;
    const esSuspension =
      estadoPlanta === PlantStatus.SUSPENDIDO ||
      estadoHistorialActual === PlantStatus.SUSPENDIDO;
    if (plantHistory && plantHistory?.dateTo == undefined) {
      setValues({
        id: plant.id,
        positionId: plant.position.id,
        agentId: plant.agent.id,
        organizationalSubUnitId: plant.organizationalSubUnit.id,
        characterPlantID: plant.characterplantID,
        currentStatusID: estadoHistorialActual,
        dateFrom: plantHistory.dateFrom,
        dateTo: plantHistory.dateTo,
        licenseDate: esLicencia ? plantHistory.dateFrom : '',
        suspensionDate: esSuspension ? plantHistory.dateFrom : '',
      });
    } else {
      setValues({
        id: plant.id,
        positionId: plant.position.id,
        agentId: plant.agent.id,
        organizationalSubUnitId: plant.organizationalSubUnit.id,
        characterPlantID: plant.characterplantID,
        currentStatusID: estadoPlanta,
        dateFrom: '',
        dateTo: '',
        licenseDate: '',
        suspensionDate: '',
      });
    }
  }, [plant, plantHistory, setValues]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requiresCese && !values.dateTo) {
      toast.error("La fecha de cese es obligatoria para la baja definitiva");
      return;
    }
    if (requiresLicense && !values.licenseDate) {
      toast.error("La fecha de licencia transitoria es obligatoria");
      return;
    }
    if (requiresSuspension && !values.suspensionDate) {
      toast.error("La fecha de suspensión es obligatoria");
      return;
    }
    if (licenseOutOfRange) {
      toast.error("La licencia transitoria debe estar dentro del periodo de la designación");
      return;
    }
    if (suspensionOutOfRange) {
      toast.error("La suspensión debe estar dentro del periodo de la designación");
      return;
    }
    const data = values;
    const updatePlant: PlantPositionRequest = {
      positionId: data.positionId,
      agentId: data.agentId,
      organizationalSubUnit: plant?.organizationalSubUnit.id || 0,
      characterplantID: toCharacterPlantApi(data.characterPlantID),
      currentStatusID: toPlantStatusApi(data.currentStatusID),
      dateFrom: data.dateFrom ?? '',
      dateTo: data.dateTo?.trim() || undefined,
      licenseDate: data.licenseDate?.trim() || undefined,
      suspensionDate: data.suspensionDate?.trim() || undefined,
      id: data.id,
      reasonForMovement: "",
    };
    console.log("Planta Update " + JSON.stringify(updatePlant));
    try {
      await dispatch(updatePlantPosition({ plantId: data.id, plantPositionRequest: updatePlant })).unwrap();
      toast.success("Planta de cargo actualizada con éxito");
      navigate(-1);
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("Error al actualizar la planta de cargo");
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center p-2 mb-2 border border-gray-200 bg-[#cddafd] rounded-t-lg">
        <h5 className="text-1xl font-bold text-gray-700 dark:text-white">Editar Planta de Cargos</h5>
        <Button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors shadow-sm"
        >
          ← Volver
        </Button>
      </div>
      <form onSubmit={onSubmit}>
        <h5 className="p-2 mb-0 text-1xl font-bold  text-gray-900 dark:text-white border border-gray-200 bg-gray-100">
          Información Personal
        </h5>
        <div className="grid grid-cols-4 mb-3 gap-4">
          <div>
            <Label htmlFor="firstname">Nombre</Label>
            <Input value={plant?.agent.firstname} readOnly disabled />
          </div>
          <div>
            <Label htmlFor="lastname">Apellido</Label>
            <Input value={plant?.agent.lastname} readOnly disabled />
          </div>
          <div>
            <Label htmlFor="documenttype">Tipo Doc.</Label>
            <Select value={plant?.agent.documenttype} disabled>
              {Object.entries(DocumentType).map(([key, docType]) => (
                <option key={key} value={key}>
                  {docType}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="document">Documento</Label>
            <Input value={plant?.agent.document} readOnly />
          </div>
        </div>
        <h5 className="p-2 mb-0 text-1xl font-bold  text-gray-900 dark:text-white border border-gray-200 bg-gray-100">
          Información de Cargo.
        </h5>
        <div className="grid grid-cols-3 mb-3 gap-4">
          <div>
            <Label htmlFor="positionCode">Cod. Cargo</Label>
            <Input value={plant?.position.point.positionCode} readOnly className="outline-green-600" />
          </div>
          <div>
            <Label htmlFor="namePosition">Tipo Cargo</Label>
            <Input value={plant?.position.point.namePosition} readOnly className="outline-green-600" />
          </div>
          <div>
            <Label htmlFor="pointsAvailable">Ptos Disponibles.</Label>
            <Input
              value={computeAvailablePoints(
                plant?.position?.pointsAvailable ?? 0,
                plant?.position?.point?.amountPoint ?? 0
              )}
              readOnly
              className="outline-green-600"
            />
          </div>
          <div>
            <Label htmlFor="characterplantID">Caracter Cargo</Label>
            <Input value={plant?.characterplantID} readOnly className="outline-green-600" />
          </div>
          <div>
            <Label htmlFor="currentStatusID">Estado Actual</Label>
            <Input value={plant?.currentStatusID} readOnly className="outline-green-600" />
          </div>
          <div>
            <Label htmlFor="nameUnit">Unidad Org.</Label>
            <Input value={plant?.position.organizationalUnit.nameUnit} readOnly className="outline-green-600" />
          </div>
        </div>
        <h5 className="p-2 mb-0 text-1xl font-bold  text-gray-900 dark:text-white border border-gray-200 bg-gray-100">
          Información de Planta.
        </h5>
        <div className="grid grid-cols-3 mb-3 gap-4">
          <div>
            <Label htmlFor="dateFrom">
              {esReincorporacion ? "Fecha Reactivación" : "Fecha Desde"}
            </Label>
            <Input type="date" name="dateFrom" value={values.dateFrom} onChange={handleChange} className="outline-green-600" />
          </div>
          <div>
            <Label htmlFor="dateTo">Fecha Cese{requiresCese ? " *" : ""}</Label>
            <Input type="date" name="dateTo" value={values.dateTo} onChange={handleChange} className="outline-green-600" />
          </div>
          <div>
            <Label htmlFor="licenseDate">
              Fecha Licencia Transitoria{requiresLicense ? " *" : ""}
            </Label>
            <Input type="date" name="licenseDate" value={values.licenseDate} onChange={handleChange} className="outline-green-600" />
            {licenseOutOfRange && (
              <p className="text-red-500">La licencia debe estar dentro del periodo</p>
            )}
          </div>
          <div>
            <Label htmlFor="suspensionDate">
              Fecha de Suspensión{requiresSuspension ? " *" : ""}
            </Label>
            <Input type="date" name="suspensionDate" value={values.suspensionDate} onChange={handleChange} className="outline-green-600" />
            {suspensionOutOfRange && (
              <p className="text-red-500">La suspensión debe estar dentro del periodo</p>
            )}
          </div>
          <div>
            <Label htmlFor="movementForReason">Estado Planta</Label>
            <Select name="currentStatusID" value={values.currentStatusID} onChange={handleChange} className="outline-green-600">
              {Object.values(PlantStatus).map((plantState) => (
                <option key={plantState} value={plantState}>
                  {plantState}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-3 my-4">
          <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-5 py-2.5 rounded-lg cursor-pointer transition-colors shadow-sm">
            Modificar
          </Button>
          <Button type="button" onClick={() => navigate(-1)} className="bg-gray-500 hover:bg-gray-600 text-white font-medium text-sm px-5 py-2.5 rounded-lg cursor-pointer transition-colors shadow-sm">
            Volver
          </Button>
        </div>
        <div className="mt-8">
          <h3 className="text-base font-semibold text-gray-800 mb-3">Historial de Estados del Cargo</h3>
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100 border-b border-gray-200">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Id Cargo
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Estado Actual
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Fecha Inicio
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Fecha Cese
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                        <div className="flex justify-center items-center">
                          <Spinner />
                        </div>
                      </td>
                    </tr>
                  ) : paginatedHistories.length > 0 ? (
                    paginatedHistories.map((plantHistory) => (
                      <tr key={plantHistory.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3 whitespace-nowrap text-left text-sm font-medium text-gray-700">
                          {plantHistory.id}
                        </td>
                        <td className="px-6 py-3 whitespace-nowrap text-left text-sm text-gray-600">
                          {plantHistory.plantStatus}
                        </td>
                        <td className="px-6 py-3 whitespace-nowrap text-left text-sm text-gray-600">
                          {plantHistory.dateFrom ?? "N/A"}
                        </td>
                        <td className="px-6 py-3 whitespace-nowrap text-left text-sm text-gray-600">
                          {plantHistory.dateTo || "N/A"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-6 text-center text-sm text-gray-500">
                        No hay historial registrado para este cargo.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {Array.isArray(plantHistories) && plantHistories.length > 0 && (
              <Pagination
                currentPage={page}
                totalPages={Math.ceil(plantHistories.length / pageSize)}
                totalItems={plantHistories.length}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(newSize) => {
                  setPageSize(newSize);
                  setPage(1);
                }}
                pageSizeOptions={[5, 10, 20]}
              />
            )}
          </div>
        </div>
      </form>
    </div>
  );
};
