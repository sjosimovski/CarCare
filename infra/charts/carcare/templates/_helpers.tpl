{{/* Labels put on every object of the chart. */}}
{{- define "carcare.labels" -}}
app.kubernetes.io/part-of: carcare
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version }}
{{- end }}
