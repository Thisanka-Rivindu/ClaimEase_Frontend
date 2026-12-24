import { Alert, App, Button, Card, Form, Skeleton } from 'antd'
import { Formik } from 'formik'
import { useCallback } from 'react'
import { useNavigate, useParams } from 'react-router'
import { getUsers } from '../../api/adminApi'
import { createPolicy, getPolicy, updatePolicy } from '../../api/policyApi'
import LoadError from '../../components/common/LoadError'
import PageHeader from '../../components/common/PageHeader'
import FormikDatePicker from '../../components/forms/FormikDatePicker'
import FormikInput from '../../components/forms/FormikInput'
import FormikNumber from '../../components/forms/FormikNumber'
import FormikRemoteSelect from '../../components/forms/FormikRemoteSelect'
import FormikSelect from '../../components/forms/FormikSelect'
import { ADD_ON, COVER_TYPE, toOptions, VEHICLE_TYPE } from '../../constants/policy'
import { ROLES } from '../../constants/roles'
import { PATHS } from '../../constants/routePaths'
import { useApi } from '../../hooks/useApi'
import { toFormikErrors } from '../../utils/formErrors'
import { policySchema, policyUpdateSchema } from '../../validation/policySchemas'

const EMPTY = {
  policyNumber: '',
  policyholderId: null,
  vehicle: {
    registrationNo: '',
    make: '',
    model: '',
    year: null,
    vehicleType: null,
    chassisNo: '',
    engineNo: '',
  },
  coverType: null,
  addOns: [],
  coverAmountLkr: null,
  excessLkr: null,
  validFrom: null,
  validTo: null,
}

/** Keeps only the fields the form edits. */
function toFormValues({ policyholder, vehicle, ...policy }) {
  const pick = (source, shape) => Object.fromEntries(Object.keys(shape).map((key) => [key, source[key]]))
  return {
    ...pick(policy, EMPTY),
    policyholderId: policyholder.id,
    vehicle: pick(vehicle, EMPTY.vehicle),
    reason: '',
  }
}

const toOption = ({ id, fullName, nic, email }) => ({ value: id, label: `${fullName} (${nic ?? email})` })

async function findPolicyholders(search) {
  const { data } = await getUsers({ role: ROLES.POLICYHOLDER, search, size: 20 })
  return data.content.filter((user) => user.status !== 'INACTIVE').map(toOption)
}

function PolicyForm({ policy }) {
  const navigate = useNavigate()
  const { message } = App.useApp()
  const goBack = () => navigate(PATHS.ADMIN_POLICIES)

  async function handleSubmit(values, { setErrors }) {
    try {
      await (policy ? updatePolicy(policy.id, values) : createPolicy(values))
      message.success(policy ? 'Policy updated' : 'Policy created')
      goBack()
    } catch (error) {
      setErrors(toFormikErrors(error.errors))
    }
  }

  return (
    <Formik
      initialValues={policy ? toFormValues(policy) : EMPTY}
      validationSchema={policy ? policyUpdateSchema : policySchema}
      onSubmit={handleSubmit}
    >
      {({ handleSubmit: submit, isSubmitting }) => (
        <Form layout="vertical" onSubmitCapture={submit}>
          <div className="flex max-w-4xl flex-col gap-6">
            <Card title="Policy">
              <div className="grid gap-x-6 md:grid-cols-2">
                <FormikInput name="policyNumber" label="Policy number" required />
                <FormikRemoteSelect
                  name="policyholderId"
                  label="Policyholder"
                  placeholder="Search by name, email or full NIC"
                  loadOptions={findPolicyholders}
                  initialOptions={policy ? [toOption(policy.policyholder)] : []}
                  required
                />
                <FormikDatePicker name="validFrom" label="Valid from" required />
                <FormikDatePicker name="validTo" label="Valid to" extra="Last day of cover" required />
              </div>
            </Card>
            <Card title="Vehicle">
              <div className="grid gap-x-6 md:grid-cols-2">
                <FormikInput
                  name="vehicle.registrationNo"
                  label="Registration number"
                  placeholder="WP CAB-1234"
                  required
                />
                <FormikSelect
                  name="vehicle.vehicleType"
                  label="Vehicle type"
                  options={toOptions(VEHICLE_TYPE)}
                  required
                />
                <FormikInput name="vehicle.make" label="Make" required />
                <FormikInput name="vehicle.model" label="Model" required />
                <FormikNumber name="vehicle.year" label="Year of manufacture" required />
                <FormikInput name="vehicle.chassisNo" label="Chassis number" required />
                <FormikInput name="vehicle.engineNo" label="Engine number" required />
              </div>
            </Card>
            <Card title="Cover">
              <div className="grid gap-x-6 md:grid-cols-2">
                <FormikSelect name="coverType" label="Cover type" options={toOptions(COVER_TYPE)} required />
                <FormikSelect name="addOns" label="Add-ons" mode="multiple" options={toOptions(ADD_ON)} />
                <FormikNumber name="coverAmountLkr" label="Cover amount" money required />
                <FormikNumber
                  name="excessLkr"
                  label="Excess"
                  extra="Paid by the policyholder on each claim"
                  money
                  required
                />
              </div>
            </Card>
            {policy && (
              <Card>
                <FormikInput
                  name="reason"
                  label="Reason for change"
                  type="textarea"
                  rows={2}
                  extra="Kept in the audit log."
                  required
                />
              </Card>
            )}
            <div className="flex gap-3">
              <Button type="primary" htmlType="submit" loading={isSubmitting}>
                {policy ? 'Save changes' : 'Create policy'}
              </Button>
              <Button onClick={goBack}>Cancel</Button>
            </div>
          </div>
        </Form>
      )}
    </Formik>
  )
}

function EditPolicy({ id }) {
  const { data: policy, error, reload } = useApi(useCallback(() => getPolicy(id), [id]))

  if (error) return <LoadError error={error} onRetry={reload} />
  if (!policy) return <Skeleton active paragraph={{ rows: 12 }} />
  if (policy.status === 'CANCELLED') {
    return <Alert type="info" showIcon message="This policy is cancelled and cannot be changed." />
  }
  return <PolicyForm policy={policy} />
}

export default function PolicyFormPage() {
  const { id } = useParams()
  return (
    <>
      <PageHeader title={id ? 'Edit policy' : 'New policy'} />
      {id ? <EditPolicy key={id} id={id} /> : <PolicyForm />}
    </>
  )
}
