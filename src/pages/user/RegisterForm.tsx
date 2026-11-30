import { useAppDispatch, useAppSelector } from "../../hooks/store";
import { useForm } from "react-hook-form";
import { registerUser, updateRegisterUser } from "../../services/userService";
import { Label } from "../../components/ui/Label";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { ChangeEvent, useEffect, useState } from "react";
import { RootState } from "../../features";
import { fetchAllRole } from "../../features/role/roleThunk";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import { fetchUserById } from "../../features/user/userThunk";
import Button from '@/components/ui/Button';
import { registerSchema } from "../../domain/auth/register";
import { toApiRole } from "../../constants/Roles";


//import { UserRequest, UserWithId } from "../../models/user";


interface RegisterFormInputs {
  id: number;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  roles: number;
  photo: FileList;
}


export const RegisterForm = ({ mode }: { mode: "create" | "edit" }) => {

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { register, handleSubmit, setValue, reset } = useForm<RegisterFormInputs>();

  const { roles } = useAppSelector((state: RootState) => state.role);
  const { user } = useAppSelector((state: RootState) => state.users);

  const [selectedRol, setSelectedRol] = useState<string[]>([]);

  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchAllRole());
  }, [dispatch]);

  useEffect(() => {
    if (mode === "edit" && id) {
      dispatch(fetchUserById(Number(id)));
    }
  }, [id, mode, dispatch]);

useEffect(() => {
  if (mode !== "edit" || !user) return;

  setValue("username", user.username ?? "");
  setValue("email", user.email ?? "");

  const primaryRoleId = user.roles?.[0]?.id;
  if (primaryRoleId) {
    setValue("roles", primaryRoleId);
  }

 

}, [mode, user, setValue]);

  const handleChangeSelect = (event: ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(
      event.target.selectedOptions,
      (option) => option.value
    );
    // setRol(values);
    setSelectedRol(values);
  };

  const onSubmit = async (data: RegisterFormInputs) => {
    const rolesToSend = selectedRol.flatMap((id) => {
      const rolData = roles.find((rol) => rol.id === Number(id));
      const roleEnum = toApiRole(rolData?.roleEnum ?? "");
      return roleEnum ? [{ id: rolData?.id ?? Number(id), roleEnum }] : [];
    });

    if (mode === "create") {
      const parsed = registerSchema.safeParse({
        username: data.username,
        email: data.email,
        password: data.password,
        confirmPassword: data.confirmPassword,
        roles: rolesToSend.map((role) => role.roleEnum),
      });

      if (!parsed.success) {
        toast.error(parsed.error.issues[0]?.message ?? "Datos inválidos");
        return;
      }
    }

    if (mode === "edit" && id) {

      const updateUser = {
      
        username: data.username,
        email: data.email,
        roles: rolesToSend,
        //files: FileList,
      }

    

      try {
        await dispatch(updateRegisterUser({ userId: Number(id), updateUser: updateUser, file: data.photo[0]})).unwrap();
        toast.success("Usuario actualizado con éxito");
        navigate(-1);
      } catch (error) {

        if (typeof error === "string") {
          toast.error(error);
        } else if (error instanceof Error) {
          toast.error(error.message);
        } else {
          toast.error("Error al actualizar el usuario");
        }
      }
      return;
    }

    const createUser = {
      username: data.username,
      password: data.password,
      email: data.email, // si existe
      file: FileList,
      roles: rolesToSend, // o el rol que corresponda
    };

    const formData = new FormData();

    formData.append(
      "createUser",
      new Blob([JSON.stringify(createUser)], { type: "application/json" })
    );

    if (data.photo && data.photo.length > 0) {

      formData.append("file", data.photo[0]);
    }


    try {
      await dispatch(registerUser(formData)).unwrap();
      reset();
      toast.success("Usuario registrado con éxito");
      navigate(-1);
    } catch (error) {
      if (error instanceof Error) toast.error(error?.message);
      else toast.error("Error al registrar el usuario");
    }



  };

  return (
    <div>
      <div className="flex justify-between items-center p-2 mb-4 border border-gray-200 bg-[#cddafd] rounded-t-lg">
        <h5 className="text-1xl font-bold text-gray-700 dark:text-white">
          {mode === "create" ? "Nuevo Usuario" : "Editar Usuario"}
        </h5>
        <Button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors shadow-sm"
        >
          ← Volver
        </Button>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 w-96 mx-auto"
      >
        <Label>
          Email:
          <Input {...register("email")} className="w-full" />
        </Label>

        <Label>
          Usuario:
          <Input {...register("username")} className="w-full" />
        </Label>

        {mode === "create"  && (
          <>
            <Label>
              Contraseña:
              <Input type="password" {...register("password")} className="w-full" />
            </Label>
            <Label>
              Confirmar contraseña:
              <Input
                type="password"
                {...register("confirmPassword")}
                className="w-full" />
            </Label>
          </>
        )}

        <Label>
          Roles:
          <Select {...register("roles", { valueAsNumber: true })} onChange={handleChangeSelect}  >
            <option value="">Seleccione</option>
            {roles.map((rol) => (
              <option key={rol.id} value={rol.id}>
                {rol.roleEnum}
              </option>
            ))}
          </Select>
        </Label>


        <Label>
          Foto de perfil:
        </Label>
        {mode === "edit" && user?.profilePicturePath && (
          <div>

            <img
              src={`${API_BASE_URL}${user.profilePicturePath}`}
              alt="Foto de perfil"
              className="w-32 h-32 rounded object-cover mb-2"
            />
          </div>

        )}
        <Input type="file" {...register("photo")} className="w-full" />


        <div className="flex gap-3">
          <Button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-2.5 px-4 rounded-lg cursor-pointer shadow-sm transition-colors"
          >
            {mode === "create" ? "Registrar" : "Actualizar"}
          </Button>
          <Button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium text-sm py-2.5 px-4 rounded-lg cursor-pointer shadow-sm transition-colors"
          >
            Volver
          </Button>
        </div>
      </form>
    </div>
  );
};