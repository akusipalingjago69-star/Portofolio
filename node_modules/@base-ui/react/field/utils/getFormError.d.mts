import type { Errors } from "../../internals/form-context/FormContext.mjs";
/**
 * Returns the `<Form>` error for the field, or `null` when it has none or the error is empty.
 */
export declare function getFormError(errors: Errors, name: string | undefined): string | string[] | null;