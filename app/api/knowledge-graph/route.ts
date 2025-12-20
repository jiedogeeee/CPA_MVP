/**
 * 知识图谱API
 * 
 * 提供CPA知识图谱的查询、分析和路径规划功能，
 * 支持个性化学习和认知诊断。
 */

import { NextRequest, NextResponse } from 'next/server'
import { knowledgeGraphService } from '@/lib/services/knowledge-graph'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const nodeId = searchParams.get('nodeId')
    const maxDistance = searchParams.get('maxDistance')
    const startNodeId = searchParams.get('startNodeId')
    const targetNodeId = searchParams.get('targetNodeId')

    switch (action) {
      case 'graph':
        // 获取完整知识图谱
        const graph = await knowledgeGraphService.getKnowledgeGraph()
        return NextResponse.json({
          success: true,
          data: graph
        })

      case 'node':
        // 获取特定知识节点
        if (!nodeId) {
          return NextResponse.json(
            { error: 'Node ID is required' },
            { status: 400 }
          )
        }
        const node = await knowledgeGraphService.getKnowledgeNode(nodeId)
        return NextResponse.json({
          success: true,
          data: node
        })

      case 'related':
        // 获取相关知识点
        if (!nodeId) {
          return NextResponse.json(
            { error: 'Node ID is required' },
            { status: 400 }
          )
        }
        const relatedNodes = await knowledgeGraphService.getRelatedKnowledgeNodes(
          nodeId, 
          maxDistance ? parseInt(maxDistance) : 2
        )
        return NextResponse.json({
          success: true,
          data: relatedNodes
        })

      case 'prerequisites':
        // 获取前置知识点
        if (!nodeId) {
          return NextResponse.json(
            { error: 'Node ID is required' },
            { status: 400 }
          )
        }
        const prerequisites = await knowledgeGraphService.getPrerequisiteKnowledgeNodes(nodeId)
        return NextResponse.json({
          success: true,
          data: prerequisites
        })

      case 'subsequent':
        // 获取后续知识点
        if (!nodeId) {
          return NextResponse.json(
            { error: 'Node ID is required' },
            { status: 400 }
          )
        }
        const subsequent = await knowledgeGraphService.getSubsequentKnowledgeNodes(nodeId)
        return NextResponse.json({
          success: true,
          data: subsequent
        })

      case 'path':
        // 获取学习路径
        if (!startNodeId || !targetNodeId) {
          return NextResponse.json(
            { error: 'Start node ID and target node ID are required' },
            { status: 400 }
          )
        }
        const path = await knowledgeGraphService.getLearningPath(startNodeId, targetNodeId)
        return NextResponse.json({
          success: true,
          data: path
        })

      default:
        return NextResponse.json({
          message: 'Knowledge Graph API',
          actions: [
            'graph - Get full knowledge graph',
            'node?nodeId={id} - Get specific knowledge node',
            'related?nodeId={id}&maxDistance={num} - Get related knowledge nodes',
            'prerequisites?nodeId={id} - Get prerequisite knowledge nodes',
            'subsequent?nodeId={id} - Get subsequent knowledge nodes',
            'path?startNodeId={id}&targetNodeId={id} - Get learning path'
          ]
        })
    }
  } catch (error) {
    console.error('Error in knowledge graph API:', error)
    return NextResponse.json(
      { error: 'Failed to process knowledge graph request' },
      { status: 500 }
    )
  }
}