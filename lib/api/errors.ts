export interface ApiErrorBody {
  code: string;
  message: string;
  details: Record<string, string[]>;
  request_id: string | null;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, string[]>;
  readonly requestId: string | null;

  constructor(status: number, body: Partial<ApiErrorBody>) {
    super(body.message ?? "Erro inesperado.");
    this.name = "ApiError";
    this.status = status;
    this.code = body.code ?? "UNKNOWN";
    this.details = body.details ?? {};
    this.requestId = body.request_id ?? null;
  }

  get isUnauthenticated() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }
}

const CODE_MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: "Sua sessão expirou. Entre novamente.",
  FORBIDDEN: "Você não tem permissão para realizar esta ação. Fale com o administrador da sua empresa.",
  INVALID_ORIGIN: "Não foi possível validar a origem da requisição. Recarregue a página e tente novamente.",
  WEAK_PASSWORD: "A senha não atende aos requisitos mínimos. Use entre 10 e 72 caracteres.",
  NOT_FOUND: "Não encontramos o que você procura.",
  TOO_MANY_REQUESTS: "Muitas tentativas. Aguarde um instante e tente de novo.",
  VALIDATION_FAILED: "Alguns campos precisam de ajustes.",
  UPSTREAM_UNAVAILABLE: "A API está fora do ar no momento.",
  INTERNAL_ERROR: "Algo deu errado do nosso lado. Tente novamente.",
  INVALID_CREDENTIALS: "E-mail ou senha incorretos.",
  USER_DEACTIVATED: "Este e-mail pertence a um usuário desativado. Reative o usuário em vez de convidar de novo.",
  EMAIL_ALREADY_IN_USE: "Este e-mail já está em uso.",
  MATERIAL_NOT_FOUND: "Este material não existe mais ou foi desativado. Recarregue a lista.",
  LAST_ADMINISTRATOR: "A empresa precisa de ao menos um Administrador da empresa ativo. Promova outro usuário antes de continuar.",
};

const FIELD_CODE_MESSAGES: Record<string, string> = {
  REQUIRED: "Campo obrigatório.",
  STRING: "Valor inválido.",
  MAX: "Texto longo demais.",
  INVALID: "Valor inválido.",
};

export function messageForError(error: unknown): string {
  if (error instanceof ApiError) {
    return CODE_MESSAGES[error.code] ?? error.message;
  }
  return "Algo deu errado. Tente novamente.";
}

/** Maps the API `details` ({campo: [CODIGOS]}) to pt-BR messages per field. */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  const out: Record<string, string> = {};
  for (const [field, codes] of Object.entries(error.details)) {
    const first = codes[0];
    if (first) out[field] = FIELD_CODE_MESSAGES[first] ?? CODE_MESSAGES[first] ?? first;
  }
  return out;
}
