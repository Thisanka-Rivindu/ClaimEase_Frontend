import { Form, Modal } from 'antd'
import { Formik } from 'formik'
import { reasonSchema } from '../../validation/policySchemas'
import FormikInput from '../forms/FormikInput'

/** Confirms an action that needs a reason. Stays open if `onConfirm` fails. */
export default function ReasonModal({ open, title, description, confirmText, danger = true, onConfirm, onClose }) {
  async function handleSubmit({ reason }, { setErrors }) {
    try {
      await onConfirm(reason.trim())
    } catch (error) {
      setErrors(error.errors ?? {})
    }
  }

  return (
    <Formik initialValues={{ reason: '' }} validationSchema={reasonSchema} onSubmit={handleSubmit}>
      {({ submitForm, isSubmitting, resetForm }) => (
        <Modal
          open={open}
          title={title}
          okText={confirmText}
          okButtonProps={{ danger }}
          confirmLoading={isSubmitting}
          onOk={submitForm}
          onCancel={onClose}
          afterClose={() => resetForm()}
        >
          <p>{description}</p>
          <Form layout="vertical">
            <FormikInput name="reason" label="Reason" type="textarea" rows={3} required extra="Kept in the audit log." />
          </Form>
        </Modal>
      )}
    </Formik>
  )
}
