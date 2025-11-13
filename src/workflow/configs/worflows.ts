const ADDINVESTOR = {
    "workflowName": "ADD_INVESTOR",
    "tasks": {
        "add_investor": {
            "status": "PENDING",
            "authorizedRoles": "[02fc7952-6255-4fab-a3de-6e856a6e2bf7]",
            "transitions": {
                "SUBMITTED": "review_investor"
            }
        },
        "review_investor": {
            "status": "PENDING",
            "authorizedRoles": "02fc7952-6255-4fab-a3de-6e856a6e2bf7",
            "transitions": {
                "SUBMITTED": "add_inv",
                "APPROVED": "approve_investor",
                "REJECTED": "reject_investor"
            }
        },
        "add_inv": {
            "status": "PENDING",
            "role": "02fc7952-6255-4fab-a3de-6e856a6e2bf7",
            "transitions": {}
        },
        "approve_investor": {
            "status": "COMPLETED",
            "role": null,
            "transitions": {}
        },
        "reject_investor": {
            "status": "PENDING",
            "role": "02fc7952-6255-4fab-a3de-6e856a6e2bf7",
            "transitions": {}
        }
    }
}

const CREATE_DP_USER = {
    "workflowName": "CREATE_DP_USER",
    "tasks": {
        "create_dp_user": {
            "authorizedRoles": ["224fe32e-e964-4115-b7ff-5cb389b2acba"],
            "transitions": {
                "SUBMITTED": "review_dp_user"
            }
        },
        "review_dp_user": {
            "status": "PENDING",
            "authorizedRoles": ["ROLE_AMC_ADMIN_CHECKER"],
            "roles": ["07216f67-947e-44f2-8410-5091ab5a953b"],
            "transitions": {}
        },
        "action_dp_user": {
            "authorizedRoles": ["07216f67-947e-44f2-8410-5091ab5a953b"],
            "transitions": {
                "APPROVE": "approve_dp_user",
                "REJECT": "reject_dp_user"
            }
        },
        "approve_dp_user": {
            "status": "COMPLETED",
            "roles": null,
            "transitions": {}
        },
        "reject_dp_user": {
            "status": "PENDING",
            "roles": ["224fe32e-e964-4115-b7ff-5cb389b2acba"],
            "transitions": {}
        }
    }
}

const PRECLEARANCE_WF = {
    "workflowName": "PRECLEARANCE_WF",
    "workflowDescription": "Preclearance Workflow",
    "tasks": {
        "create_preclearance_request": {
            "authorizedRoles": ["b34d7992-24d4-4bc3-8fdf-057683eed083"],
            "transitions": {
                "SUBMIT": "create_task"
            }
        },
        "create_task": {
            "status": "Pending Review 1",
            "authorizedRoles": ["b34d7992-24d4-4bc3-8fdf-057683eed083"],
            "roles": ["f7e281df-cb87-4cc7-900d-bf60eebeb6b9"],
            "transitions": {}
        },
        "cancel_preclearance_request": {
            "transitions": {
                "CANCEL": "cancel_co"
            }
        },
        "action_co": {
            "authorizedRoles": ["f7e281df-cb87-4cc7-900d-bf60eebeb6b9"],
            "transitions": {
                "APPROVE": "approve_co",
                "REJECT": "reject_co",
                "CANCEL": "cancel_co"
            }
        },
        "approve_co": {
            "status": "Approved",
            "roles": null,
            "transitions": {}
        },
        "reject_co": {
            "status": "Rejected",
            "roles": ["b34d7992-24d4-4bc3-8fdf-057683eed083"],
            "transitions": {}
        },
        "cancel_co": {
            "status": "Cancelled",
            "roles": null,
            "transitions": {}
        }
    }
}

export const WORKFLOWMAP = new Map<any, any>([
    ['PRECLEARANCE_WF', PRECLEARANCE_WF]
]);