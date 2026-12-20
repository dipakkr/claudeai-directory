import { designResponse, type DesignFileParams } from "@/data/website-designs/response";

export function GET(request: Request, context: DesignFileParams) {
  return designResponse("web-design-systems", request, context);
}
