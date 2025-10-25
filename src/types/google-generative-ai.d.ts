declare module "@google/generative-ai" {
  export interface InlineDataPart {
    inlineData: {
      mimeType: string;
      data: string;
    };
  }

  export interface TextPart {
    text: string;
  }

  export type Part = InlineDataPart | TextPart;

  export interface Content {
    role?: string;
    parts: Part[];
  }

  export interface CandidateContent {
    parts?: Part[];
  }

  export interface Candidate {
    content?: CandidateContent;
  }

  export interface GenerateContentResponse {
    candidates?: Candidate[];
  }

  export interface GenerateContentResult {
    response: GenerateContentResponse;
  }

  export interface GenerationConfig {
    temperature?: number;
    topP?: number;
    topK?: number;
    maxOutputTokens?: number;
    responseMimeType?: string;
    imageFormat?: string;
  }

  export interface ContentRequest {
    contents: Content[];
    generationConfig?: GenerationConfig;
  }

  export interface GenerativeModel {
    generateContent(request: ContentRequest): Promise<GenerateContentResult>;
  }

  export class GoogleGenerativeAI {
    constructor(apiKey: string);
    getGenerativeModel(options: { model: string }): GenerativeModel;
  }
}
