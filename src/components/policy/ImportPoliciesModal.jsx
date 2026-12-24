import { InboxOutlined } from '@ant-design/icons'
import { Alert, Button, Modal, Table, Upload } from 'antd'
import { useState } from 'react'

const TEMPLATE =
  'policyNumber,policyholderNic,registrationNo,make,model,year,vehicleType,chassisNo,engineNo,coverType,addOns,coverAmountLkr,excessLkr,validFrom,validTo\n' +
  'POL-0001,199012345678,WP CAB-1234,Toyota,Axio,2018,CAR,NKE165-1234567,1NZ-1234567,COMPREHENSIVE,NATURAL_DISASTER|STRIKE_RIOT,5000000,25000,2026-01-01,2026-12-31\n'
const TEMPLATE_URL = `data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE)}`

const COLUMNS = [
  { title: 'Row', dataIndex: 'row', width: 64 },
  { title: 'Column', dataIndex: 'field' },
  { title: 'Problem', dataIndex: 'message' },
]

/** `onImport(file)` returns { totalRows, imported, errors }, and closes this when all rows were saved. */
export default function ImportPoliciesModal({ open, onImport, onClose }) {
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState([])
  const [importing, setImporting] = useState(false)

  async function handleImport() {
    setImporting(true)
    try {
      setErrors((await onImport(file)).errors)
    } catch {
      setErrors([]) // the API client has already shown the message
    } finally {
      setImporting(false)
    }
  }

  function reset() {
    setFile(null)
    setErrors([])
  }

  return (
    <Modal
      open={open}
      title="Import policies from CSV"
      okText="Import"
      okButtonProps={{ disabled: !file }}
      confirmLoading={importing}
      onOk={handleImport}
      onCancel={onClose}
      afterClose={reset}
      width={640}
    >
      <p>
        Each policyholder must already have an account, and is matched by NIC. If any row has a problem, nothing is
        imported. Up to 1,000 rows.{' '}
        <Button type="link" href={TEMPLATE_URL} download="policies-template.csv" style={{ padding: 0, height: 'auto' }}>
          Download template
        </Button>
      </p>
      <Upload.Dragger
        accept=".csv,text/csv"
        maxCount={1}
        fileList={file ? [file] : []}
        beforeUpload={(chosen) => {
          setFile(chosen)
          setErrors([])
          return false // sent by the Import button
        }}
        onRemove={reset}
      >
        <InboxOutlined style={{ fontSize: 32 }} aria-hidden />
        <p>Click or drop a CSV file here</p>
      </Upload.Dragger>
      {errors.length > 0 && (
        <div className="mt-4 flex flex-col gap-3">
          <Alert
            type="error"
            showIcon
            message="Nothing was imported. Fix these rows and choose the file again."
          />
          <Table
            size="small"
            columns={COLUMNS}
            dataSource={errors}
            rowKey={({ row, field }) => `${row}-${field}`}
            pagination={{ pageSize: 10, hideOnSinglePage: true }}
          />
        </div>
      )}
    </Modal>
  )
}
