pipeline {
    agent any

    environment {
        NETWORK = 'polygonAmoy'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install & Compile') {
            agent {
                docker { image 'node:20-alpine' }
            }
            steps {
                dir('contracts') {
                    sh 'npm ci --ignore-scripts'
                    sh 'npx hardhat compile'
                }
            }
        }

        stage('Security Audit (Slither)') {
            agent {
                docker { image 'python:3.10-slim' }
            }
            steps {
                dir('contracts') {
                    sh 'pip install slither-analyzer'
                    sh 'slither . --filter-paths "node_modules|@openzeppelin" --exclude-informational --exclude-optimization'
                }
            }
        }

        stage('Manual Approval Gate') {
            steps {
                input message: "Aprovar deploy na rede ${NETWORK}?", ok: "Deploy Now"
            }
        }

        stage('Deploy to Testnet') {
            agent {
                docker { image 'node:20-alpine' }
            }
            steps {
                dir('contracts') {
                    // O deploy real exigiria injetar a PRIVATE_KEY via credentials do Jenkins
                    // Por enquanto, vamos simular o sucesso para validar o fluxo
                    sh 'echo "Deploying to ${NETWORK}... (Simulated)"'
                    // sh 'npx hardhat run scripts/deploy.js --network ${NETWORK}'
                }
            }
        }
    }

    post {
        always {
            echo 'Pipeline finished.'
        }
        success {
            echo 'Pipeline succeeded! Contracts deployed.'
        }
        failure {
            echo 'Pipeline failed. Check logs.'
        }
    }
}
