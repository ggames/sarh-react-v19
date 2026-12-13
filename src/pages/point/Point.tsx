import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAppDispatch } from "../../hooks/store";
import { PointsVirtualizedTable as PointsTable } from "./PointsTable";
import { fetchPoints, updatePointByPercentage } from "../../features/point/pointThunk";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { LuPercent, LuSave } from "react-icons/lu";
import Button from '@/components/ui/Button';
import { percentageSchema } from "../../domain/point/percentage";

type PercentageFields = {
    percentage: number;
};

export const Point = () => {
    const dispatch = useAppDispatch();
    const [isApplying, setIsApplying] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<PercentageFields>();

    const onSubmit = async (data: PercentageFields) => {
        const parsed = percentageSchema.safeParse(data);
        if (!parsed.success) {
            toast.error("Por favor ingrese un porcentaje válido mayor a 0.");
            return;
        }
        const percentageNum = parsed.data.percentage;

        const result = await Swal.fire({
            title: "¿Aplicar aumento general de paritaria?",
            html: `Se incrementará la cantidad de puntos de <b>todos los cargos registrados</b> en un <b>${percentageNum}%</b>.<br/><br/>¿Desea continuar?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Sí, aplicar aumento",
            cancelButtonText: "Cancelar"
        });

        if (!result.isConfirmed) return;

        setIsApplying(true);
        try {
            await dispatch(
                updatePointByPercentage({ percentage: { percentage: percentageNum } })
            ).unwrap();
            await dispatch(fetchPoints()).unwrap();
            toast.success(
                `Aumento del ${percentageNum}% aplicado exitosamente a todos los cargos.`
            );
            reset();
        } catch (error: unknown) {
            const errorMsg =
                typeof error === "string"
                    ? error
                    : error instanceof Error
                        ? error.message
                        : "Error al aplicar el aumento por porcentaje.";
            toast.error(errorMsg);
        } finally {
            setIsApplying(false);
        }
    };

    return (
        <div className="container max-w-6xl mx-auto px-4 py-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    Configuración de Puntos y Paritaria
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                    Actualice los puntos de los tipos de cargos de forma global (aplicando un porcentaje de aumento de paritaria a todos los registros) o modifique individualmente el puntaje de cada cargo en la tabla.
                </p>
            </div>

            {/* Tarjeta de Aumento General por Porcentaje */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                    <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                        <LuPercent className="text-xl" />
                    </span>
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            Aumento General de Paritaria
                        </h2>
                        <p className="text-xs text-gray-500">
                            Si todos los cargos comparten el mismo porcentaje de incremento, ingréselo aquí para recalcular automáticamente los puntos de cada registro.
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="mt-4 flex flex-col sm:flex-row items-start sm:items-end gap-3 max-w-xl">
                    <div className="w-full sm:w-64">
                        <label
                            htmlFor="percentage"
                            className="block text-sm font-medium text-gray-700 mb-1"
                        >
                            Porcentaje de Aumento (%)
                        </label>
                        <div className="relative">
                            <input
                                type="number"
                                id="percentage"
                                step="0.01"
                                min="0.01"
                                max="1000"
                                placeholder="Ej: 15.5"
                                disabled={isApplying}
                                {...register("percentage", {
                                    required: "El porcentaje es requerido",
                                    min: { value: 0.01, message: "El porcentaje debe ser mayor a 0" },
                                    valueAsNumber: true
                                })}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 pr-8 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100"
                            />
                            <span className="absolute right-3 top-2 text-gray-400 text-sm font-medium">
                                %
                            </span>
                        </div>
                        {errors.percentage && (
                            <p className="text-xs text-red-500 mt-1">
                                {errors.percentage.message}
                            </p>
                        )}
                    </div>

                    <Button
                        type="submit"
                        disabled={isApplying}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 transition"
                    >
                        {isApplying ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Aplicando...</span>
                            </>
                        ) : (
                            <>
                                <LuSave className="text-base" />
                                <span>Guardar Aumento de Paritaria</span>
                            </>
                        )}
                    </Button>
                </form>
            </div>

            {/* Tabla de cargos con edición individual */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                <PointsTable />
            </div>
        </div>
    );
};