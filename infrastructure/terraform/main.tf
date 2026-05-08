# Aegis Global - Infrastructure Deployment (AWS)
# This module deploys the core networking, Kubernetes cluster (EKS), RDS (PostGIS), and ElastiCache.

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}

# 1. VPC Configuration
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "5.1.0"

  name = "aegis-vpc-prod"
  cidr = "10.0.0.0/16"

  azs             = ["us-east-1a", "us-east-1b", "us-east-1c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = false
}

# 2. EKS Cluster (Microservices & Model Serving)
module "eks" {
  source          = "terraform-aws-modules/eks/aws"
  version         = "19.16.0"
  cluster_name    = "aegis-eks-cluster"
  cluster_version = "1.28"
  vpc_id          = module.vpc.vpc_id
  subnet_ids      = module.vpc.private_subnets

  eks_managed_node_groups = {
    general = {
      instance_types = ["t3.xlarge"]
      min_size       = 3
      max_size       = 10
      desired_size   = 3
    }
    gpu_inferencing = {
      instance_types = ["g4dn.xlarge"] # Nvidia T4 for PyTorch models
      min_size       = 1
      max_size       = 5
      desired_size   = 2
    }
  }
}

# 3. RDS PostgreSQL with PostGIS
module "db" {
  source  = "terraform-aws-modules/rds/aws"
  version = "6.1.0"

  identifier = "aegis-postgres-prod"

  engine               = "postgres"
  engine_version       = "15.3"
  family               = "postgres15"
  major_engine_version = "15"
  instance_class       = "db.r6g.large" # Memory optimized for heavy spatial queries
  
  allocated_storage     = 100
  max_allocated_storage = 1000

  db_name  = "aegis_db"
  username = "aegis_admin"
  port     = 5432

  multi_az               = true
  db_subnet_group_name   = module.vpc.database_subnet_group_name
  vpc_security_group_ids = [module.vpc.default_security_group_id]
}

# 4. Redis Cluster (ElastiCache)
resource "aws_elasticache_cluster" "redis" {
  cluster_id           = "aegis-redis-prod"
  engine               = "redis"
  node_type            = "cache.m6g.large"
  num_cache_nodes      = 2
  parameter_group_name = "default.redis7"
  engine_version       = "7.0"
  port                 = 6379
  security_group_ids   = [module.vpc.default_security_group_id]
  subnet_group_name    = module.vpc.elasticache_subnet_group_name
}

# NOTE: Apache MSK (Managed Kafka) would be defined below for data ingestion streaming.
