import { setIn } from 'formik'

/** Turns the backend's { "vehicle.make": "..." } into the nested shape Formik expects. */
export function toFormikErrors(errors) {
  return Object.entries(errors).reduce((all, [field, message]) => setIn(all, field, message), {})
}
