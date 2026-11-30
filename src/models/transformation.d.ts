export interface Transformation {

    resolutionNumber?: string;
    date?: string;
    reason?: string;
    pdfFile?: File;
}

export interface TransformationWithId extends Transformation {
    id: number;
    hasPdf?: boolean;
    pdfFileName?: string;
    pdfContentType?: string;
}
