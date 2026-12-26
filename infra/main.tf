provider "kind" {}

# One control-plane node and two worker nodes, each one is a Docker container.
resource "kind_cluster" "this" {
  name = var.cluster_name

  # Kubeconfig is written next to the user's other kubeconfigs, not into the repo.
  kubeconfig_path = pathexpand("~/.kube/${var.cluster_name}-config")
  wait_for_ready  = true

  kind_config {
    kind        = "Cluster"
    api_version = "kind.x-k8s.io/v1alpha4"

    node {
      role = "control-plane"
    }

    node {
      role = "worker"
    }

    node {
      role = "worker"
    }
  }
}

# Both providers log in to the cluster that was just created.
provider "kubernetes" {
  host                   = kind_cluster.this.endpoint
  client_certificate     = kind_cluster.this.client_certificate
  client_key             = kind_cluster.this.client_key
  cluster_ca_certificate = kind_cluster.this.cluster_ca_certificate
}

provider "helm" {
  kubernetes = {
    host                   = kind_cluster.this.endpoint
    client_certificate     = kind_cluster.this.client_certificate
    client_key             = kind_cluster.this.client_key
    cluster_ca_certificate = kind_cluster.this.cluster_ca_certificate
  }
}

locals {
  namespace = "carcare-${var.env}"
}

# The application itself lives in the module in modules/app.
module "app" {
  source = "./modules/app"

  namespace             = local.namespace
  chart_path            = "${path.module}/charts/carcare"
  image_registry        = var.image_registry
  image_tag             = var.image_tag
  core_service_replicas = var.core_service_replicas
  auth_service_replicas = var.auth_service_replicas
  postgres_user         = var.postgres_user
  postgres_password     = var.postgres_password
  jwt_secret            = var.jwt_secret
}

# The two resources used to live in this file. These blocks tell Terraform that
# they are the same objects at a new address, so nothing is destroyed.
moved {
  from = kubernetes_namespace_v1.app
  to   = module.app.kubernetes_namespace_v1.app
}

moved {
  from = helm_release.carcare
  to   = module.app.helm_release.carcare
}
