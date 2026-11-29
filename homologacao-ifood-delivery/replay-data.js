'use strict';

globalThis.VITRINE_REPLAY = {
  "simulado": true,
  "geradoEm": "2026-11-29T01:23:34.981Z",
  "fonte": {
    "executionDir": "execucao-2026-11-29T01-18-11-650Z",
    "startedAt": "2026-11-29T01:18:11.652Z",
    "finishedAt": "2026-11-29T01:18:11.731Z",
    "veredito": "passed"
  },
  "verificacao": {
    "executadoEm": "2026-11-29T01:23:34.981Z",
    "comando": "pnpm run verificar",
    "testes": {
      "total": 18,
      "pass": 18,
      "fail": 0,
      "durationMs": 195.2601,
      "exitCode": 0
    },
    "harness": {
      "veredito": "passed",
      "durationMs": 81,
      "cenariosAprovados": 2,
      "cenariosTotal": 2
    }
  },
  "metricas": {
    "totalEventosRecebidos": 11,
    "eventosDuplicadosDescartados": 1,
    "eventosAcked": 11,
    "ordenacaoPorCreatedAt": true,
    "durationMs": 81
  },
  "cenarios": [
    {
      "nome": "fluxo-feliz-delivery-proprio",
      "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
      "veredito": "passed",
      "durationMs": 17,
      "eventosValidados": [
        "PLACED",
        "CONFIRMED",
        "SEPARATION_STARTED",
        "SEPARATION_ENDED",
        "READY_TO_PICKUP",
        "DISPATCHED",
        "CONCLUDED"
      ]
    },
    {
      "nome": "cancelamento-com-motivo-valido",
      "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
      "veredito": "passed",
      "durationMs": 7,
      "motivoUsado": "503",
      "eventosValidados": [
        "PLACED",
        "CONFIRMED",
        "CANCELLATION_REQUESTED",
        "CANCELLED"
      ]
    }
  ],
  "trilha": [
    {
      "timestamp": "2026-11-29T01:18:11.652Z",
      "type": "info",
      "message": "Início da execução de homologação local",
      "details": {}
    },
    {
      "timestamp": "2026-11-29T01:18:11.663Z",
      "type": "mock",
      "message": "Simulador local iniciado",
      "details": {}
    },
    {
      "timestamp": "2026-11-29T01:18:11.666Z",
      "type": "arrange",
      "message": "Pedidos de teste criados no simulador",
      "details": {
        "fluxoFelizOrderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "cancelamentoOrderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "eventoDuplicado": "evt-6aace68a-f456-4dda-a85a-0e841f9b66ee",
        "observacao": "fila invertida propositalmente para exercitar ordenação por createdAt"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.694Z",
      "type": "auth",
      "message": "Autenticação OAuth local concluída",
      "details": {
        "grantType": "client_credentials"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.703Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "eventos-iniciais",
        "id": "evt-6aace68a-f456-4dda-a85a-0e841f9b66ee",
        "code": "PLACED",
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "createdAt": "2026-11-29T01:18:11.668Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.704Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "eventos-iniciais",
        "id": "evt-ee7c4485-d8f4-4204-b098-bae83345d36c",
        "code": "PLACED",
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "createdAt": "2026-11-29T01:18:11.670Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.706Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "eventos-iniciais",
        "received": 3,
        "unique": 2,
        "duplicateIds": [
          "evt-6aace68a-f456-4dda-a85a-0e841f9b66ee"
        ],
        "acknowledgedIds": [
          "evt-6aace68a-f456-4dda-a85a-0e841f9b66ee",
          "evt-ee7c4485-d8f4-4204-b098-bae83345d36c"
        ],
        "codes": [
          "PLACED",
          "PLACED"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.707Z",
      "type": "action",
      "message": "consultar detalhes do pedido do fluxo feliz",
      "details": {
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "status": "PLACED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.709Z",
      "type": "action",
      "message": "confirmar pedido do fluxo feliz",
      "details": {
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "status": "ACCEPTED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.710Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-confirmacao-fluxo-feliz",
        "id": "evt-d792f6db-c96d-443a-b325-2a4d4fb28d0e",
        "code": "CONFIRMED",
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "createdAt": "2026-11-29T01:18:11.713Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.712Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "apos-confirmacao-fluxo-feliz",
        "received": 1,
        "unique": 1,
        "duplicateIds": [],
        "acknowledgedIds": [
          "evt-d792f6db-c96d-443a-b325-2a4d4fb28d0e"
        ],
        "codes": [
          "CONFIRMED"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.713Z",
      "type": "action",
      "message": "iniciar preparo do fluxo feliz",
      "details": {
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "status": "ACCEPTED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.714Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-inicio-preparo-fluxo-feliz",
        "id": "evt-d50e1738-4f7a-405a-a77c-59da194e3254",
        "code": "SEPARATION_STARTED",
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "createdAt": "2026-11-29T01:18:11.719Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.716Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "apos-inicio-preparo-fluxo-feliz",
        "received": 1,
        "unique": 1,
        "duplicateIds": [],
        "acknowledgedIds": [
          "evt-d50e1738-4f7a-405a-a77c-59da194e3254"
        ],
        "codes": [
          "SEPARATION_STARTED"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.717Z",
      "type": "action",
      "message": "marcar pedido pronto",
      "details": {
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "status": "ACCEPTED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.718Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-pronto-fluxo-feliz",
        "id": "evt-db087870-b4b9-44ba-8ff3-b9f4af96d764",
        "code": "SEPARATION_ENDED",
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "createdAt": "2026-11-29T01:18:11.724Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.718Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-pronto-fluxo-feliz",
        "id": "evt-daf25dfd-5427-4d3b-909d-6dad26f7fb2a",
        "code": "READY_TO_PICKUP",
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "createdAt": "2026-11-29T01:18:11.725Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.719Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "apos-pronto-fluxo-feliz",
        "received": 2,
        "unique": 2,
        "duplicateIds": [],
        "acknowledgedIds": [
          "evt-db087870-b4b9-44ba-8ff3-b9f4af96d764",
          "evt-daf25dfd-5427-4d3b-909d-6dad26f7fb2a"
        ],
        "codes": [
          "SEPARATION_ENDED",
          "READY_TO_PICKUP"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.720Z",
      "type": "action",
      "message": "despachar entrega própria",
      "details": {
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "status": "ACCEPTED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.721Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-despacho-fluxo-feliz",
        "id": "evt-3172a397-3fc2-4ac3-9d26-e22111bfc09c",
        "code": "DISPATCHED",
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "createdAt": "2026-11-29T01:18:11.729Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.721Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-despacho-fluxo-feliz",
        "id": "evt-190e556e-893c-4b33-b8f6-6ab799e25c76",
        "code": "CONCLUDED",
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2",
        "createdAt": "2026-11-29T01:18:11.730Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.722Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "apos-despacho-fluxo-feliz",
        "received": 2,
        "unique": 2,
        "duplicateIds": [],
        "acknowledgedIds": [
          "evt-3172a397-3fc2-4ac3-9d26-e22111bfc09c",
          "evt-190e556e-893c-4b33-b8f6-6ab799e25c76"
        ],
        "codes": [
          "DISPATCHED",
          "CONCLUDED"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.723Z",
      "type": "assert",
      "message": "Fluxo feliz validado",
      "details": {
        "orderId": "ord-cf4499e2-85f9-426c-a52e-7d566b3a4de2"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.723Z",
      "type": "action",
      "message": "consultar detalhes do pedido de cancelamento",
      "details": {
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "status": "PLACED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.724Z",
      "type": "action",
      "message": "confirmar pedido do cenário de cancelamento",
      "details": {
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "status": "ACCEPTED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.725Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-confirmacao-cancelamento",
        "id": "evt-7138705c-cf22-4a5d-bf90-5b64c2953a3c",
        "code": "CONFIRMED",
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "createdAt": "2026-11-29T01:18:11.735Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.726Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "apos-confirmacao-cancelamento",
        "received": 1,
        "unique": 1,
        "duplicateIds": [],
        "acknowledgedIds": [
          "evt-7138705c-cf22-4a5d-bf90-5b64c2953a3c"
        ],
        "codes": [
          "CONFIRMED"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.726Z",
      "type": "action",
      "message": "motivos de cancelamento consultados",
      "details": {
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "codes": [
          "501",
          "502",
          "503",
          "509"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.728Z",
      "type": "action",
      "message": "solicitar cancelamento com motivo válido",
      "details": {
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "status": "ACCEPTED"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.729Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-cancelamento",
        "id": "evt-3b281f7d-0f0e-40d6-883b-afee2cb980b5",
        "code": "CANCELLATION_REQUESTED",
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "createdAt": "2026-11-29T01:18:11.739Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.729Z",
      "type": "event",
      "message": "Evento persistido na trilha antes do ACK",
      "details": {
        "label": "apos-cancelamento",
        "id": "evt-9e18918f-9a19-4e89-acb0-4886e96f3aaa",
        "code": "CANCELLED",
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "createdAt": "2026-11-29T01:18:11.740Z"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.730Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "apos-cancelamento",
        "received": 2,
        "unique": 2,
        "duplicateIds": [],
        "acknowledgedIds": [
          "evt-3b281f7d-0f0e-40d6-883b-afee2cb980b5",
          "evt-9e18918f-9a19-4e89-acb0-4886e96f3aaa"
        ],
        "codes": [
          "CANCELLATION_REQUESTED",
          "CANCELLED"
        ]
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.730Z",
      "type": "assert",
      "message": "Cancelamento validado",
      "details": {
        "orderId": "ord-39d83fb1-c8cf-48fb-b711-0fe9851d636e",
        "motivo": "503"
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.730Z",
      "type": "polling",
      "message": "Eventos processados e confirmados com ACK",
      "details": {
        "label": "polling-final-vazio",
        "received": 0,
        "unique": 0,
        "duplicateIds": [],
        "acknowledgedIds": [],
        "codes": []
      }
    },
    {
      "timestamp": "2026-11-29T01:18:11.731Z",
      "type": "assert",
      "message": "Veredito final da execução local: passed",
      "details": {
        "totalEventosRecebidos": 11,
        "duplicados": 1
      }
    }
  ]
};
