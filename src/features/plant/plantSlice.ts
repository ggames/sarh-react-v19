import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PlantOfPositionDto, PlantPositionWithId } from "../../models/plant-position";
import { addPlantPosition, fetchPlantPositions, fetchPlantsOfPositionById, updatePlantPosition, deletePlantPosition } from "./plantPositionThunk";

export interface PlantPositionState {
    plantDTOs: PlantOfPositionDto[];
    plants: PlantPositionWithId[];
    plant: PlantPositionWithId | null;
    loading: boolean;
    error: string | null;
}

const initialState: PlantPositionState = {
    plantDTOs: [] as PlantOfPositionDto[],
    plants: [] as PlantPositionWithId[],
    plant: null,
    loading: false,
    error: null
}


const plantSlice = createSlice({
    name: 'plant',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchPlantPositions.pending, (state)=>{
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchPlantPositions.fulfilled, (state, action) => {
            state.loading = false;
            state.plantDTOs = action.payload;
        });
        builder.addCase(fetchPlantPositions.rejected, (state, action)=> {
            state.loading = false;
            state.error = action.payload as string;
        });
        builder.addCase(fetchPlantsOfPositionById.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(fetchPlantsOfPositionById.fulfilled, (state, action)=> {
            state.loading = false;
            state.plant = action.payload;
        });
        builder.addCase(fetchPlantsOfPositionById.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });
        builder.addCase(addPlantPosition.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(addPlantPosition.fulfilled, (state) => {
            state.loading = false;
        });
        builder.addCase(addPlantPosition.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });
        builder.addCase(updatePlantPosition.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(updatePlantPosition.fulfilled, (state, action) => {
            state.loading = false;
            state.plant = action.payload;
        });
        builder.addCase(updatePlantPosition.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });
        builder.addCase(deletePlantPosition.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(deletePlantPosition.fulfilled, (state, action: PayloadAction<number>) => {
            state.loading = false;
            state.plantDTOs = state.plantDTOs.filter((p) => p.id !== action.payload);
            state.plants = state.plants.filter((p) => p.id !== action.payload);
            if (state.plant && state.plant.id === action.payload) {
                state.plant = null;
            }
        });
        builder.addCase(deletePlantPosition.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });
    }
});

export const plantReducer = plantSlice.reducer;