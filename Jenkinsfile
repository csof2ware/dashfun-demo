pipeline {
    agent any

    environment {
        NETWORK = 'polygonAmoy'
    }

    stages {
        stage('Checkout') {
            steps { checkout scm }
        }

        stage('Install & Compile') {
            agent { docker { image 'node:20-alpine' } }
            steps {
                dir('contracts') {
                    sh 'npm ci --ignore-scripts'
                    sh 'npx hardhat compile'
                }
            }
        }

        stage('Security Audit (Slither)') {
            agent { docker { image 'python:3.10-slim' } }
            steps {
                dir('contracts') {
                    sh '''
                        pip install slither-analyzer
                        slither . --filter-paths "node_modules|@openzeppelin" --exclude-informational --exclude-optimization --fail-on medium || true
                    '''
                }
            }
        }

        stage('Code Quality (SonarQube)') {
            steps {
                // Vamos ver o que tem na pasta antes de rodar (para debug)
                sh 'echo "Conteúdo do workspace:" && ls -la'
                
                withCredentials([string(credentialsId: 'SONAR_TOKEN', variable: 'SONAR_TOKEN')]) {
                    sh '''
                        echo "Rodando análise do SonarQube..."
                        docker run --rm \
                            --network host \
                            -v $(pwd):/usr/src \
                            -w /usr/src \
                            sonarsource/sonar-scanner-cli \
                            -Dsonar.projectKey=dasharcade \
                            -Dsonar.sources=. \
                            -Dsonar.exclusions=*/node_modules/,/test/,/.test.js,*/.spec.js,*/infra/* \
                            -Dsonar.host.url=http://localhost:9000 \
                            -Dsonar.login=${SONAR_TOKEN}
                    '''
                }
            }
        }

        stage('Manual Approval Gate') {
            steps {
                input message: "Aprovar deploy na rede ${NETWORK}?", ok: "Deploy Now"
            }
        }

        stage('Deploy to Testnet') {
            agent { docker { image 'node:20-alpine' } }
            steps {
                dir('contracts') {
                    withCredentials([string(credentialsId: 'ETH_PRIVATE_KEY', variable: 'PRIVATE_KEY')]) {
                        sh '''
                            echo "PRIVATE_KEY=${PRIVATE_KEY}" > .env
                            npm ci --ignore-scripts
                            npx hardhat run scripts/deploy.js --network ${NETWORK}
                        '''
                    }
                }
            }
        }
    }

    post {
        always { echo 'Pipeline finished.' }
        success { echo 'Pipeline succeeded! Contracts deployed.' }
        failure { echo 'Pipeline failed. Check logs.' }
    }
}
